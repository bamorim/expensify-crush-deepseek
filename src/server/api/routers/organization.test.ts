import { describe, it, expect, vi, beforeEach } from "vitest";
import { organizationRouter } from "./organization";
import { db } from "~/server/db";
import { faker } from "@faker-js/faker";

describe("organization router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("create", () => {
    it("should create an organization and make user an admin", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.create({ name: "Test Org" });

      expect(result.name).toEqual("Test Org");

      // Verify organization was created
      const organization = await db.organization.findUnique({
        where: { id: result.id },
      });

      expect(organization).toBeDefined();

      // Verify user was made admin
      const membership = await db.userOrganization.findFirst({
        where: {
          userId: user.id,
          organizationId: result.id,
        },
      });

      expect(membership).toBeDefined();
      expect(membership?.role).toEqual("ADMIN");
    });
  });

  describe("list", () => {
    it("should list organizations user belongs to", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      // Create organizations
      const org1 = await db.organization.create({
        data: {
          name: "Test Org 1",
          memberships: {
            create: {
              userId: user.id,
              role: "ADMIN",
            },
          },
        },
      });

      const org2 = await db.organization.create({
        data: {
          name: "Test Org 2",
          memberships: {
            create: {
              userId: user.id,
              role: "MEMBER",
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.list();

      expect(result).toHaveLength(2);
      expect(result.map((org) => org.name)).toEqual([
        "Test Org 2",
        "Test Org 1",
      ]); // Sorted by createdAt desc
    });
  });

  describe("get", () => {
    it("should get organization if user is a member", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      const org = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: user.id,
              role: "ADMIN",
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.get({ id: org.id });

      expect(result).toBeDefined();
      expect(result?.id).toEqual(org.id);
    });

    it("should return null if user is not a member", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      const otherUser = await db.user.create({
        data: {
          name: "Other User",
          email: faker.internet.email(),
        },
      });

      const org = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: otherUser.id,
              role: "ADMIN",
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.get({ id: org.id });

      expect(result).toBeNull();
    });
  });

  describe("update", () => {
    it("should update organization if user is admin", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      const org = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: user.id,
              role: "ADMIN",
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.update({
        id: org.id,
        name: "Updated Org",
      });

      expect(result.name).toEqual("Updated Org");

      // Verify the update
      const updatedOrg = await db.organization.findUnique({
        where: { id: org.id },
      });

      expect(updatedOrg?.name).toEqual("Updated Org");
    });

    it("should throw error if user is not admin", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      const org = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: user.id,
              role: "MEMBER", // Not admin
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.update({
          id: org.id,
          name: "Updated Org",
        }),
      ).rejects.toThrow("Not authorized to update this organization");
    });
  });

  describe("delete", () => {
    it("should delete organization if user is admin", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      const org = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: user.id,
              role: "ADMIN",
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.delete({ id: org.id });

      expect(result.id).toEqual(org.id);

      // Verify the organization was deleted
      const deletedOrg = await db.organization.findUnique({
        where: { id: org.id },
      });

      expect(deletedOrg).toBeNull();
    });

    it("should throw error if user is not admin", async () => {
      const user = await db.user.create({
        data: {
          name: "Test User",
          email: faker.internet.email(),
        },
      });

      const org = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: user.id,
              role: "MEMBER", // Not admin
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = organizationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(caller.delete({ id: org.id })).rejects.toThrow(
        "Not authorized to delete this organization",
      );
    });
  });
});


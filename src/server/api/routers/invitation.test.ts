import { describe, it, expect, vi, beforeEach } from "vitest";
import { invitationRouter } from "./invitation";
import { db } from "~/server/db";
import { faker } from "@faker-js/faker";

describe("invitation router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("create", () => {
    it("should create invitation for valid admin user", async () => {
      // Create test users and organization
      const adminUser = await db.user.create({
        data: {
          name: "Admin User",
          email: faker.internet.email(),
        },
      });

      const invitedUserEmail = faker.internet.email();

      const organization = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: adminUser.id,
              role: "ADMIN",
            },
          },
        },
      });

      const mockSession = {
        user: adminUser,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = invitationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.create({
        email: invitedUserEmail,
        organizationId: organization.id,
        role: "MEMBER",
      });

      expect(result.email).toEqual(invitedUserEmail);
      expect(result.organizationId).toEqual(organization.id);
      expect(result.role).toEqual("MEMBER");
      expect(result.invitedById).toEqual(adminUser.id);

      // Verify invitation was created in database
      const invitation = await db.invitation.findUnique({
        where: { id: result.id },
      });

      expect(invitation).toBeDefined();
      expect(invitation?.token).toBeDefined();
      expect(invitation?.expires).toBeInstanceOf(Date);
    });

    it("should throw error for non-admin user", async () => {
      const memberUser = await db.user.create({
        data: {
          name: "Member User",
          email: faker.internet.email(),
        },
      });

      const organization = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: memberUser.id,
              role: "MEMBER", // Not admin
            },
          },
        },
      });

      const mockSession = {
        user: memberUser,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = invitationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.create({
          email: faker.internet.email(),
          organizationId: organization.id,
          role: "MEMBER",
        }),
      ).rejects.toThrow("Not authorized to invite users to this organization");
    });

    it("should throw error for existing member", async () => {
      const adminUser = await db.user.create({
        data: {
          name: "Admin User",
          email: faker.internet.email(),
        },
      });

      const existingMemberEmail = faker.internet.email();

      const existingMember = await db.user.create({
        data: {
          name: "Existing Member",
          email: existingMemberEmail,
        },
      });

      const organization = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: [
              {
                userId: adminUser.id,
                role: "ADMIN",
              },
              {
                userId: existingMember.id,
                role: "MEMBER",
              },
            ],
          },
        },
      });

      const mockSession = {
        user: adminUser,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = invitationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.create({
          email: existingMemberEmail,
          organizationId: organization.id,
          role: "MEMBER",
        }),
      ).rejects.toThrow("User is already a member of this organization");
    });
  });

  describe("accept", () => {
    it("should accept valid invitation", async () => {
      // Create test data
      const adminUser = await db.user.create({
        data: {
          name: "Admin User",
          email: faker.internet.email(),
        },
      });

      const invitedUserEmail = faker.internet.email();

      const invitedUser = await db.user.create({
        data: {
          name: "Invited User",
          email: invitedUserEmail,
        },
      });

      const organization = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: adminUser.id,
              role: "ADMIN",
            },
          },
        },
      });

      // Create invitation
      const invitation = await db.invitation.create({
        data: {
          email: invitedUserEmail,
          organizationId: organization.id,
          role: "MEMBER",
          token: "test-token",
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
          invitedById: adminUser.id,
        },
      });

      const mockSession = {
        user: invitedUser,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = invitationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.accept({ token: invitation.token });

      expect(result.userId).toEqual(invitedUser.id);
      expect(result.organizationId).toEqual(organization.id);
      expect(result.role).toEqual("MEMBER");

      // Verify membership was created
      const membership = await db.userOrganization.findFirst({
        where: {
          userId: invitedUser.id,
          organizationId: organization.id,
        },
      });

      expect(membership).toBeDefined();
      expect(membership?.role).toEqual("MEMBER");

      // Verify invitation was deleted
      const deletedInvitation = await db.invitation.findUnique({
        where: { id: invitation.id },
      });

      expect(deletedInvitation).toBeNull();
    });

    it("should throw error for expired invitation", async () => {
      const invitedUserEmail = faker.internet.email();

      const invitedUser = await db.user.create({
        data: {
          name: "Invited User",
          email: invitedUserEmail,
        },
      });

      const adminUser = await db.user.create({
        data: {
          name: "Admin User",
          email: faker.internet.email(),
        },
      });

      const organization = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: adminUser.id,
              role: "ADMIN",
            },
          },
        },
      });

      // Create expired invitation
      const expiredInvitation = await db.invitation.create({
        data: {
          email: invitedUserEmail,
          organizationId: organization.id,
          role: "MEMBER",
          token: "expired-token",
          expires: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
          invitedById: adminUser.id,
        },
      });

      const mockSession = {
        user: invitedUser,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = invitationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.accept({ token: expiredInvitation.token }),
      ).rejects.toThrow("Invalid or expired invitation");
    });

    it("should throw error for email mismatch", async () => {
      const invitedUserEmail = faker.internet.email();

      const invitedUser = await db.user.create({
        data: {
          name: "Invited User",
          email: invitedUserEmail,
        },
      });

      const wrongUser = await db.user.create({
        data: {
          name: "Wrong User",
          email: faker.internet.email(),
        },
      });

      const adminUser = await db.user.create({
        data: {
          name: "Admin User",
          email: faker.internet.email(),
        },
      });

      const organization = await db.organization.create({
        data: {
          name: "Test Org",
          memberships: {
            create: {
              userId: adminUser.id,
              role: "ADMIN",
            },
          },
        },
      });

      // Create invitation for invitedUser
      const invitation = await db.invitation.create({
        data: {
          email: invitedUserEmail,
          organizationId: organization.id,
          role: "MEMBER",
          token: "test-token",
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
          invitedById: adminUser.id,
        },
      });

      const mockSession = {
        user: wrongUser, // Different user
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = invitationRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.accept({ token: invitation.token }),
      ).rejects.toThrow("This invitation is for a different email address");
    });
  });
});
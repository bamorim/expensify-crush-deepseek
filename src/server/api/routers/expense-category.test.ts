import { describe, it, expect, vi, beforeEach } from "vitest";
import { expenseCategoryRouter } from "./expense-category";
import { db } from "~/server/db";
import { faker } from "@faker-js/faker";

describe("expense category router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("create", () => {
    it("should create an expense category if user is admin", async () => {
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

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.create({
        organizationId: org.id,
        name: "Travel",
        description: "Travel expenses",
      });

      expect(result.name).toEqual("Travel");
      expect(result.description).toEqual("Travel expenses");
      expect(result.organizationId).toEqual(org.id);

      // Verify category was created
      const category = await db.expenseCategory.findUnique({
        where: { id: result.id },
      });

      expect(category).toBeDefined();
      expect(category?.name).toEqual("Travel");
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

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.create({
          organizationId: org.id,
          name: "Travel",
          description: "Travel expenses",
        }),
      ).rejects.toThrow("Not authorized to create expense categories in this organization");
    });
  });

  describe("list", () => {
    it("should list expense categories for organization member", async () => {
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
              role: "MEMBER",
            },
          },
        },
      });

      // Create categories
      await db.expenseCategory.create({
        data: {
          name: "Travel",
          description: "Travel expenses",
          organizationId: org.id,
        },
      });

      await db.expenseCategory.create({
        data: {
          name: "Food",
          description: "Food expenses",
          organizationId: org.id,
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.list({ organizationId: org.id });

      expect(result).toHaveLength(2);
      expect(result.map((cat) => cat.name)).toEqual(["Food", "Travel"]); // Sorted by name asc
    });

    it("should throw error if user is not organization member", async () => {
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
              role: "MEMBER",
            },
          },
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.list({ organizationId: org.id }),
      ).rejects.toThrow("Not authorized to view expense categories in this organization");
    });
  });

  describe("get", () => {
    it("should get expense category if user is organization member", async () => {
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
              role: "MEMBER",
            },
          },
        },
      });

      const category = await db.expenseCategory.create({
        data: {
          name: "Travel",
          description: "Travel expenses",
          organizationId: org.id,
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.get({ 
        id: category.id, 
        organizationId: org.id 
      });

      expect(result).toBeDefined();
      expect(result?.id).toEqual(category.id);
      expect(result?.name).toEqual("Travel");
    });

    it("should throw error if user is not organization member", async () => {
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
              role: "MEMBER",
            },
          },
        },
      });

      const category = await db.expenseCategory.create({
        data: {
          name: "Travel",
          description: "Travel expenses",
          organizationId: org.id,
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.get({ 
          id: category.id, 
          organizationId: org.id 
        })
      ).rejects.toThrow("Not authorized to view expense categories in this organization");
    });
  });

  describe("update", () => {
    it("should update expense category if user is admin", async () => {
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

      const category = await db.expenseCategory.create({
        data: {
          name: "Travel",
          description: "Travel expenses",
          organizationId: org.id,
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.update({
        id: category.id,
        organizationId: org.id,
        name: "Business Travel",
        description: "Business travel expenses",
      });

      expect(result.name).toEqual("Business Travel");
      expect(result.description).toEqual("Business travel expenses");

      // Verify the update
      const updatedCategory = await db.expenseCategory.findUnique({
        where: { id: category.id },
      });

      expect(updatedCategory?.name).toEqual("Business Travel");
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

      const category = await db.expenseCategory.create({
        data: {
          name: "Travel",
          description: "Travel expenses",
          organizationId: org.id,
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.update({
          id: category.id,
          organizationId: org.id,
          name: "Business Travel",
          description: "Business travel expenses",
        }),
      ).rejects.toThrow("Not authorized to update expense categories in this organization");
    });
  });

  describe("delete", () => {
    it("should delete expense category if user is admin", async () => {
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

      const category = await db.expenseCategory.create({
        data: {
          name: "Travel",
          description: "Travel expenses",
          organizationId: org.id,
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      const result = await caller.delete({ 
        id: category.id, 
        organizationId: org.id 
      });

      expect(result.id).toEqual(category.id);

      // Verify the category was deleted
      const deletedCategory = await db.expenseCategory.findUnique({
        where: { id: category.id },
      });

      expect(deletedCategory).toBeNull();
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

      const category = await db.expenseCategory.create({
        data: {
          name: "Travel",
          description: "Travel expenses",
          organizationId: org.id,
        },
      });

      const mockSession = {
        user,
        expires: "2030-12-31T23:59:59.999Z",
      };

      const caller = expenseCategoryRouter.createCaller({
        db: db,
        session: mockSession,
        headers: new Headers(),
      });

      await expect(
        caller.delete({ 
          id: category.id, 
          organizationId: org.id 
        })
      ).rejects.toThrow("Not authorized to delete expense categories in this organization");
    });
  });
});
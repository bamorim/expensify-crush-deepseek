import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
} from "~/server/api/trpc";

import { OrganizationRole } from "@prisma/client";

export const expenseCategoryRouter = createTRPCRouter({
  create: protectedProcedure
    .input(z.object({ 
      organizationId: z.string(),
      name: z.string().min(1),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
          role: OrganizationRole.ADMIN,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to create expense categories in this organization");
      }

      return ctx.db.expenseCategory.create({
        data: {
          name: input.name,
          description: input.description,
          organizationId: input.organizationId,
        },
      });
    }),

  list: protectedProcedure
    .input(z.object({ organizationId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Check if user is member of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to view expense categories in this organization");
      }

      return ctx.db.expenseCategory.findMany({
        where: {
          organizationId: input.organizationId,
        },
        orderBy: { name: "asc" },
      });
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string(), organizationId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Check if user is member of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to view expense categories in this organization");
      }

      return ctx.db.expenseCategory.findFirst({
        where: {
          id: input.id,
          organizationId: input.organizationId,
        },
      });
    }),

  update: protectedProcedure
    .input(z.object({ 
      id: z.string(),
      organizationId: z.string(),
      name: z.string().min(1),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
          role: OrganizationRole.ADMIN,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to update expense categories in this organization");
      }

      return ctx.db.expenseCategory.update({
        where: { id: input.id },
        data: { 
          name: input.name,
          description: input.description,
        },
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string(), organizationId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
          role: OrganizationRole.ADMIN,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to delete expense categories in this organization");
      }

      return ctx.db.expenseCategory.delete({
        where: { id: input.id },
      });
    }),
});
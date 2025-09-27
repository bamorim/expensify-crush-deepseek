import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
} from "~/server/api/trpc";

import { OrganizationRole } from "@prisma/client";

export const organizationRouter = createTRPCRouter({
  create: protectedProcedure
    .input(z.object({ name: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.organization.create({
        data: {
          name: input.name,
          memberships: {
            create: {
              userId: ctx.session.user.id,
              role: OrganizationRole.ADMIN,
            },
          },
        },
        include: {
          memberships: true,
        },
      });
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.organization.findMany({
      where: {
        memberships: {
          some: {
            userId: ctx.session.user.id,
          },
        },
      },
      include: {
        memberships: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }),

  get: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.organization.findFirst({
        where: {
          id: input.id,
          memberships: {
            some: {
              userId: ctx.session.user.id,
            },
          },
        },
        include: {
          memberships: true,
        },
      });
    }),

  update: protectedProcedure
    .input(z.object({ id: z.string(), name: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.id,
          userId: ctx.session.user.id,
          role: OrganizationRole.ADMIN,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to update this organization");
      }

      return ctx.db.organization.update({
        where: { id: input.id },
        data: { name: input.name },
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Check if user is admin of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.id,
          userId: ctx.session.user.id,
          role: OrganizationRole.ADMIN,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to delete this organization");
      }

      return ctx.db.organization.delete({
        where: { id: input.id },
      });
    }),
});
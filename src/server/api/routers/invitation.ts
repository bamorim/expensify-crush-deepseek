import { z } from "zod";
import { randomBytes } from "crypto";

import {
  createTRPCRouter,
  protectedProcedure,
} from "~/server/api/trpc";
import { sendEmail } from "~/server/email";
import {
  getInvitationEmailHtml,
  getInvitationEmailText,
  getInvitationEmailSubject,
} from "./invitation-templates";

import { OrganizationRole } from "@prisma/client";

const INVITATION_TOKEN_LENGTH = 32;
const INVITATION_EXPIRY_HOURS = 7 * 24; // 7 days

export const invitationRouter = createTRPCRouter({
  create: protectedProcedure
    .input(z.object({
      email: z.string().email(),
      organizationId: z.string(),
      role: z.nativeEnum(OrganizationRole).default(OrganizationRole.MEMBER),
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
        throw new Error("Not authorized to invite users to this organization");
      }

      // Check if user is already a member
      const existingMembership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.organizationId,
          user: {
            email: input.email,
          },
        },
      });

      if (existingMembership) {
        throw new Error("User is already a member of this organization");
      }

      // Check for existing pending invitation
      const existingInvitation = await ctx.db.invitation.findFirst({
        where: {
          email: input.email,
          organizationId: input.organizationId,
          expires: {
            gt: new Date(),
          },
        },
      });

      if (existingInvitation) {
        throw new Error("An invitation is already pending for this email");
      }

      // Generate token
      const token = randomBytes(INVITATION_TOKEN_LENGTH).toString('hex');
      const expires = new Date(Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000);

      // Create invitation
      const invitation = await ctx.db.invitation.create({
        data: {
          email: input.email,
          organizationId: input.organizationId,
          role: input.role,
          token,
          expires,
          invitedById: ctx.session.user.id,
        },
        include: {
          organization: true,
          invitedBy: true,
        },
      });

      // Send invitation email
      const acceptUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/invite/${token}`;

      await sendEmail({
        to: input.email,
        subject: getInvitationEmailSubject(invitation.organization.name),
        html: getInvitationEmailHtml({
          organizationName: invitation.organization.name,
          inviterName: invitation.invitedBy.name || 'Someone',
          role: input.role.toLowerCase(),
          acceptUrl,
        }),
        text: getInvitationEmailText({
          organizationName: invitation.organization.name,
          inviterName: invitation.invitedBy.name || 'Someone',
          role: input.role.toLowerCase(),
          acceptUrl,
        }),
      });

      return invitation;
    }),

  list: protectedProcedure
    .input(z.object({ organizationId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Check if user is admin of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: input.organizationId,
          userId: ctx.session.user.id,
          role: OrganizationRole.ADMIN,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to view invitations for this organization");
      }

      return ctx.db.invitation.findMany({
        where: {
          organizationId: input.organizationId,
        },
        include: {
          organization: true,
          invitedBy: true,
        },
        orderBy: { createdAt: "desc" },
      });
    }),

  accept: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Find valid invitation
      const invitation = await ctx.db.invitation.findFirst({
        where: {
          token: input.token,
          expires: {
            gt: new Date(),
          },
        },
        include: {
          organization: true,
        },
      });

      if (!invitation) {
        throw new Error("Invalid or expired invitation");
      }

      // Check if current user matches the invited email
      if (ctx.session.user.email !== invitation.email) {
        throw new Error("This invitation is for a different email address");
      }

      // Check if user is already a member
      const existingMembership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: invitation.organizationId,
          userId: ctx.session.user.id,
        },
      });

      if (existingMembership) {
        throw new Error("You are already a member of this organization");
      }

      // Create membership
      const membership = await ctx.db.userOrganization.create({
        data: {
          userId: ctx.session.user.id,
          organizationId: invitation.organizationId,
          role: invitation.role,
        },
        include: {
          organization: true,
        },
      });

      // Delete the invitation
      await ctx.db.invitation.delete({
        where: { id: invitation.id },
      });

      return membership;
    }),

  revoke: protectedProcedure
    .input(z.object({ invitationId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Find the invitation
      const invitation = await ctx.db.invitation.findFirst({
        where: {
          id: input.invitationId,
        },
        include: {
          organization: true,
        },
      });

      if (!invitation) {
        throw new Error("Invitation not found");
      }

      // Check if user is admin of the organization
      const membership = await ctx.db.userOrganization.findFirst({
        where: {
          organizationId: invitation.organizationId,
          userId: ctx.session.user.id,
          role: OrganizationRole.ADMIN,
        },
      });

      if (!membership) {
        throw new Error("Not authorized to revoke invitations for this organization");
      }

      // Delete the invitation
      await ctx.db.invitation.delete({
        where: { id: input.invitationId },
      });

      return { success: true };
    }),
});
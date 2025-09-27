# Task: User Invitation System

## Meta Information

- **Task ID**: `TASK-002`
- **Title**: User Invitation System
- **Status**: `Completed`
- **Priority**: `P0`
- **Created**: 2025-09-27
- **Updated**: 2025-09-27
- **Estimated Effort**: 2 hours
- **Actual Effort**: 4 hours 

## Related Documents

- **PRD**: `/docs/product/prd-main.md` (FR1)
- **Dependencies**: TASK-001

## Description

Implement user invitation system where org admins can invite users via email and users can accept invitations to join organizations.

## Acceptance Criteria

- [x] Admins can invite users via email
- [x] Invitation emails sent with magic links
- [x] Users can accept invitations to join organizations
- [x] Role-based access control (Admin/Member)
- [x] Organization-scoped data isolation

## TODOs

- [x] Add invitation model to Prisma schema
- [x] Create invitation email templates
- [x] Implement invitation sending logic
- [x] Add invitation acceptance flow
- [x] Implement role-based access control
- [x] Add basic UI for user invitations
- [x] Add tRPC router tests
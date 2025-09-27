# Task: User Invitation System

## Meta Information

- **Task ID**: `TASK-002`
- **Title**: User Invitation System
- **Status**: `Not Started`
- **Priority**: `P0`
- **Created**: 2025-09-27
- **Updated**: 2025-09-27
- **Estimated Effort**: 2 hours
- **Actual Effort**: 

## Related Documents

- **PRD**: `/docs/product/prd-main.md` (FR1)
- **Dependencies**: TASK-001

## Description

Implement user invitation system where org admins can invite users via email and users can accept invitations to join organizations.

## Acceptance Criteria

- [ ] Admins can invite users via email
- [ ] Invitation emails sent with magic links
- [ ] Users can accept invitations to join organizations
- [ ] Role-based access control (Admin/Member)
- [ ] Organization-scoped data isolation

## TODOs

- [ ] Add invitation model to Prisma schema
- [ ] Create invitation email templates
- [ ] Implement invitation sending logic
- [ ] Add invitation acceptance flow
- [ ] Implement role-based access control
- [ ] Add basic UI for user invitations
- [ ] Add tRPC router tests
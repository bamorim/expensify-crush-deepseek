# Task: Organization CRUD Operations

## Meta Information

- **Task ID**: `TASK-001`
- **Title**: Organization CRUD Operations
- **Status**: `Not Started`
- **Priority**: `P0`
- **Created**: 2025-09-27
- **Updated**: 2025-09-27
- **Estimated Effort**: 1 hour
- **Actual Effort**: 

## Related Documents

- **PRD**: `/docs/product/prd-main.md` (FR1, FR2)
- **Dependencies**: None

## Description

Add Organization model and basic CRUD operations to the existing authentication system. Users should be able to create organizations and become admins automatically.

## Acceptance Criteria

- [ ] Organization model added to Prisma schema
- [ ] Users can create new organizations
- [ ] Organization creator becomes admin automatically
- [ ] Basic tRPC router for organization operations
- [ ] Migration created and applied

## TODOs

- [ ] Add Organization model to Prisma schema
- [ ] Create migration
- [ ] Add tRPC router for organization CRUD
- [ ] Implement organization creation with auto-admin assignment
- [ ] Add basic UI for organization management
- [ ] Add tRPC router tests

## Progress Updates

## Completion Checklist

- [ ] All acceptance criteria met
- [ ] Code follows project standards
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] Code review completed

## Notes

This builds on existing NextAuth user system. Organization creator should automatically get admin role.
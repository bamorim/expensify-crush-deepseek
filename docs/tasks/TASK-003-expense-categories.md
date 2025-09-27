# Task: Expense Categories Management

## Meta Information

- **Task ID**: `TASK-003`
- **Title**: Expense Categories Management
- **Status**: `Not Started`
- **Priority**: `P0`
- **Created**: 2025-09-27
- **Updated**: 2025-09-27
- **Estimated Effort**: 1 hour
- **Actual Effort**: 

## Related Documents

- **PRD**: `/docs/product/prd-main.md` (FR3)
- **Dependencies**: TASK-001

## Description

Implement expense categories management where admins can create, edit, and delete organization-scoped expense categories.

## Acceptance Criteria

- [ ] ExpenseCategory model added to Prisma schema
- [ ] Admins can CRUD expense categories
- [ ] Categories are organization-scoped
- [ ] Categories have name and optional description
- [ ] tRPC router for category operations
- [ ] Migration created and applied

## TODOs

- [ ] Add ExpenseCategory model to Prisma schema
- [ ] Create migration
- [ ] Add tRPC router for category CRUD
- [ ] Implement organization-scoped category operations
- [ ] Add basic UI for category management
- [ ] Add tRPC router tests
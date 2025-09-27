# Task: Expense Categories Management

## Meta Information

- **Task ID**: `TASK-003`
- **Title**: Expense Categories Management
- **Status**: `Completed`
- **Priority**: `P0`
- **Created**: 2025-09-27
- **Updated**: 2025-09-27
- **Estimated Effort**: 1 hour
- **Actual Effort**: 1.5 hours

## Related Documents

- **PRD**: `/docs/product/prd-main.md` (FR3)
- **Dependencies**: TASK-001

## Description

Implement expense categories management where admins can create, edit, and delete organization-scoped expense categories.

## Acceptance Criteria

- [x] ExpenseCategory model added to Prisma schema
- [x] Admins can CRUD expense categories
- [x] Categories are organization-scoped
- [x] Categories have name and optional description
- [x] tRPC router for category operations
- [x] Migration created and applied

## TODOs

- [x] Add ExpenseCategory model to Prisma schema
- [x] Create migration
- [x] Add tRPC router for category CRUD
- [x] Implement organization-scoped category operations
- [x] Add basic UI for category management
- [x] Add tRPC router tests
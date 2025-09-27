# Task: Expense Submission System

## Meta Information

- **Task ID**: `TASK-006`
- **Title**: Expense Submission System
- **Status**: `Not Started`
- **Priority**: `P0`
- **Created**: 2025-09-27
- **Updated**: 2025-09-27
- **Estimated Effort**: 2 hours
- **Actual Effort**: 

## Related Documents

- **PRD**: `/docs/product/prd-main.md` (FR6)
- **Dependencies**: TASK-003, TASK-005

## Description

Implement expense submission system where users can submit expenses and system automatically applies policy rules.

## Acceptance Criteria

- [ ] Expense model added to Prisma schema
- [ ] Users can submit expenses with date, amount, category, description
- [ ] System applies policy rules automatically
- [ ] Auto-rejection for expenses over the limit
- [ ] Status tracking for expenses
- [ ] Migration created and applied

## TODOs

- [ ] Add Expense model to Prisma schema
- [ ] Create migration
- [ ] Add tRPC router for expense submission
- [ ] Implement policy application logic
- [ ] Add status tracking and auto-rejection
- [ ] Add expense submission UI
- [ ] Add tRPC router tests
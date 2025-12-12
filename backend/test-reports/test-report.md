# Test Report - Sweet Shop Management System

**Date**: December 13, 2025  
**Test Framework**: Jest v29.7.0  
**Total Tests**: 49  
**Passed**: 49  
**Failed**: 0  

---

## Summary

```
Test Suites: 3 passed, 3 total
Tests:       49 passed, 49 total
Snapshots:   0 total
Time:        17.085 s
```

---

## Code Coverage

| File                     | % Stmts | % Branch | % Funcs | % Lines |
|--------------------------|---------|----------|---------|---------|
| **All files**            | 96.63   | 66.66    | 97.14   | 96.39   |
| src/app.ts               | 92.85   | 100      | 0       | 92.85   |
| src/controllers          | 97.10   | 100      | 100     | 96.66   |
| src/lib/prisma.ts        | 100     | 100      | 100     | 100     |
| src/middleware           | 88.23   | 77.77    | 100     | 87.09   |
| src/routes               | 100     | 100      | 100     | 100     |
| src/services             | 98.30   | 82.35    | 100     | 98.30   |
| src/utils                | 100     | 14.28    | 100     | 100     |
| src/validators           | 100     | 100      | 100     | 100     |

---

## Test Suites

### 1. Authentication Tests (`auth.test.ts`) - 16 tests

#### POST /api/auth/register
- ✅ should register a new user successfully
- ✅ should register an admin user when role is specified
- ✅ should return 409 when email already exists
- ✅ should return 400 for invalid email format
- ✅ should return 400 for short password
- ✅ should return 400 for missing required fields

#### POST /api/auth/login
- ✅ should login successfully with correct credentials
- ✅ should return 401 for wrong password
- ✅ should return 401 for non-existent user
- ✅ should return 400 for invalid email format

#### JWT Protection
- ✅ should reject requests without token
- ✅ should reject requests with invalid token
- ✅ should reject requests with malformed authorization header
- ✅ should accept requests with valid token

#### Role-Based Access Control
- ✅ should allow ADMIN to access admin-only routes
- ✅ should deny USER access to admin-only routes

---

### 2. Sweets CRUD Tests (`sweets.test.ts`) - 19 tests

#### POST /api/sweets (Create Sweet - ADMIN only)
- ✅ should create a sweet when admin
- ✅ should return 403 when user tries to create sweet
- ✅ should return 400 for invalid data
- ✅ should return 400 for missing required fields

#### GET /api/sweets (List Sweets)
- ✅ should list all sweets
- ✅ should return empty array when no sweets exist

#### GET /api/sweets/search (Search Sweets)
- ✅ should search by name
- ✅ should search by category
- ✅ should filter by min price
- ✅ should filter by max price
- ✅ should filter by price range
- ✅ should combine multiple filters
- ✅ should return empty array when no matches

#### PUT /api/sweets/:id (Update Sweet - ADMIN only)
- ✅ should update a sweet when admin
- ✅ should return 403 when user tries to update
- ✅ should return 404 for non-existent sweet

#### DELETE /api/sweets/:id (Delete Sweet - ADMIN only)
- ✅ should delete a sweet when admin
- ✅ should return 403 when user tries to delete
- ✅ should return 404 for non-existent sweet

---

### 3. Inventory Tests (`inventory.test.ts`) - 14 tests

#### POST /api/sweets/:id/purchase (Purchase Sweet)
- ✅ should decrease quantity when purchasing
- ✅ should default to quantity 1 if not specified
- ✅ should allow admin to purchase
- ✅ should return 400 when purchasing more than available
- ✅ should return 400 when quantity is 0
- ✅ should return 404 for non-existent sweet
- ✅ should return 400 for invalid quantity
- ✅ should handle concurrent purchases correctly

#### POST /api/sweets/:id/restock (Restock Sweet - ADMIN only)
- ✅ should increase quantity when restocking
- ✅ should return 403 when user tries to restock
- ✅ should return 404 for non-existent sweet
- ✅ should return 400 for invalid quantity
- ✅ should return 400 for negative quantity
- ✅ should return 400 when quantity is missing

---

## TDD Approach

All tests were written following the **Red-Green-Refactor** cycle:

1. **RED**: Write a failing test first
2. **GREEN**: Write minimal code to make the test pass
3. **REFACTOR**: Improve code quality while keeping tests green

This ensures:
- High code coverage (96.63%)
- Reliable, well-tested functionality
- Documentation through tests
- Confidence in refactoring

---

## Running Tests

```bash
# Run all tests
cd backend
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

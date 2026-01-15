# Testing Priorities - Quick Reference

## Immediate Action Items

### 1. Critical Areas (Test These First) 🚨

These areas must have 95-100% coverage before any production deployment:

#### Security & Authentication
- [ ] Login/logout flows
- [ ] Token validation
- [ ] Password hashing
- [ ] Permission checks (RBAC)
- [ ] Session management
- [ ] Password reset flows

**Why**: Security vulnerabilities can compromise entire system
**Coverage**: 100%

#### Core Business Logic
- [ ] Critical business rules
- [ ] Payment processing
- [ ] Order/transaction workflows
- [ ] Data calculations
- [ ] State transitions

**Why**: Bugs here directly impact business operations and revenue
**Coverage**: 95-100%

#### Data Validation
- [ ] Input validation at API boundaries
- [ ] XSS prevention
- [ ] SQL injection prevention
- [ ] File upload validation
- [ ] Schema validation

**Why**: Invalid data corrupts database and creates security holes
**Coverage**: 95-100%

#### API Contracts
- [ ] All endpoint response structures
- [ ] Request validation
- [ ] HTTP status codes
- [ ] Error response formats
- [ ] Authentication middleware

**Why**: Breaking API contracts breaks all clients
**Coverage**: 90-100%

---

### 2. High Priority Areas (Next Sprint) ⚠️

Test these areas once critical coverage is established:

- [ ] Database CRUD operations (85-95% coverage)
- [ ] Error handling and logging (90-100% coverage)
- [ ] External API integrations with mocks (85-95% coverage)
- [ ] Email/notification systems (85% coverage)
- [ ] Background jobs/workers (85% coverage)

---

### 3. Medium Priority Areas (Ongoing) 📋

- [ ] State management (Redux/Vuex) - 85% coverage
- [ ] Utility functions - 95% coverage
- [ ] UI components - 70-85% coverage
- [ ] Configuration handling - 80% coverage
- [ ] Logging and monitoring - 70% coverage

---

## Most Common Gaps in Test Coverage

Based on typical projects, these areas are often under-tested:

### 1. Error Handling ❌
**What's missing**: Tests for failure scenarios

**Add tests for**:
- Network timeouts
- Database connection failures
- Malformed responses from APIs
- Out-of-memory errors
- File system errors
- Concurrent access conflicts

**Example**:
```javascript
// Often missing
it('should handle database connection timeout gracefully', async () => {
  mockDb.query.mockRejectedValue(new TimeoutError());
  const result = await getUserById(123);
  expect(result.error).toBe('Service temporarily unavailable');
  expect(logger.error).toHaveBeenCalled();
});
```

---

### 2. Edge Cases ❌
**What's missing**: Boundary value testing

**Add tests for**:
- Empty arrays/objects
- Null/undefined values
- Zero values
- Maximum integer values
- Very long strings (>10,000 chars)
- Special characters in input
- Unicode and emoji in text fields

**Example**:
```javascript
// Often missing
describe('calculateDiscount edge cases', () => {
  it('should return 0 when cart is empty', () => {
    expect(calculateDiscount([])).toBe(0);
  });

  it('should handle null discount code', () => {
    expect(calculateDiscount(cart, null)).toBe(0);
  });

  it('should handle maximum discount cap', () => {
    expect(calculateDiscount(hugeCart, 'UNLIMITED')).toBe(100);
  });
});
```

---

### 3. Authorization Checks ❌
**What's missing**: Tests verifying users can't access unauthorized resources

**Add tests for**:
- User accessing another user's data
- Non-admin accessing admin endpoints
- Expired token access
- Missing authorization header
- Tampered JWT tokens
- Cross-tenant data access

**Example**:
```javascript
// Often missing
it('should prevent user from accessing another user\'s orders', async () => {
  const user1Token = generateToken({ userId: 1 });
  const response = await request(app)
    .get('/api/users/2/orders') // Trying to access user 2's orders
    .set('Authorization', `Bearer ${user1Token}`);

  expect(response.status).toBe(403);
});
```

---

### 4. Concurrent Access ❌
**What's missing**: Race condition testing

**Add tests for**:
- Multiple simultaneous updates to same resource
- Inventory race conditions
- Payment processing race conditions
- Database transaction isolation

**Example**:
```javascript
// Often missing
it('should handle concurrent seat reservations correctly', async () => {
  const promises = Array(10).fill(null).map(() =>
    reserveSeat(eventId, seatNumber)
  );

  const results = await Promise.allSettled(promises);
  const successful = results.filter(r => r.status === 'fulfilled');

  expect(successful).toHaveLength(1); // Only one should succeed
});
```

---

### 5. Data Migrations ❌
**What's missing**: Database migration testing

**Add tests for**:
- Migration up succeeds
- Migration down (rollback) succeeds
- Data integrity after migration
- Migration idempotency

**Example**:
```javascript
// Often missing
describe('AddUserRoleMigration', () => {
  it('should add role column to users table', async () => {
    await runMigration('up');
    const columns = await getTableColumns('users');
    expect(columns).toContain('role');
  });

  it('should rollback cleanly', async () => {
    await runMigration('up');
    await runMigration('down');
    const columns = await getTableColumns('users');
    expect(columns).not.toContain('role');
  });
});
```

---

### 6. Async Operations ❌
**What's missing**: Proper async testing

**Add tests for**:
- Promise rejections
- Async timeout handling
- Race conditions in async code
- Cleanup of pending operations

**Example**:
```javascript
// Often missing
it('should clean up pending requests on component unmount', async () => {
  const { unmount } = render(<UserProfile userId={123} />);

  unmount(); // Unmount before fetch completes

  await waitFor(() => {
    expect(fetchMock.aborted).toBe(true);
  });
});
```

---

### 7. State Cleanup ❌
**What's missing**: Testing cleanup/teardown

**Add tests for**:
- Memory leaks (event listeners not removed)
- Database connections closed
- File handles closed
- Timers cleared
- Cache invalidation

**Example**:
```javascript
// Often missing
it('should remove event listeners on destroy', () => {
  const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
  const instance = new WebSocketManager();

  instance.destroy();

  expect(removeEventListenerSpy).toHaveBeenCalledWith('beforeunload', expect.any(Function));
});
```

---

## Quick Setup Guide

### For JavaScript/TypeScript Projects

**1. Install Jest**
```bash
npm install --save-dev jest @types/jest ts-jest
npm install --save-dev @testing-library/react @testing-library/jest-dom
```

**2. Create jest.config.js**
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverageFrom: [
    'src/**/*.{js,ts}',
    '!src/**/*.test.{js,ts}',
    '!src/**/*.spec.{js,ts}'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

**3. Add npm scripts to package.json**
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:coverage:check": "jest --coverage --coverageThreshold='{\"global\":{\"lines\":80}}'"
  }
}
```

---

### For Python Projects

**1. Install pytest**
```bash
pip install pytest pytest-cov pytest-mock
```

**2. Create pytest.ini**
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts =
    --cov=src
    --cov-report=html
    --cov-report=term
    --cov-fail-under=80
```

**3. Create tests directory**
```bash
mkdir tests
touch tests/__init__.py
```

---

## Coverage Analysis Checklist

Use this checklist to audit your test coverage:

### Code Coverage Metrics
- [ ] Line coverage > 80%
- [ ] Branch coverage > 75%
- [ ] Function coverage > 85%
- [ ] Critical paths have 95%+ coverage

### Test Quality
- [ ] All tests pass consistently (no flaky tests)
- [ ] Test suite runs in < 5 minutes (unit tests)
- [ ] Tests are readable and maintainable
- [ ] Tests don't depend on execution order
- [ ] External dependencies are mocked

### Critical Scenarios Covered
- [ ] Happy path for all features
- [ ] Error conditions tested
- [ ] Edge cases covered
- [ ] Security scenarios tested
- [ ] Performance scenarios tested (where applicable)

### CI/CD Integration
- [ ] Tests run on every commit
- [ ] Coverage reports generated
- [ ] PRs blocked if coverage drops
- [ ] E2E tests run before deployment

---

## Red Flags - When Coverage Numbers Lie

High coverage doesn't always mean good tests. Watch out for:

### 🚩 Red Flag #1: Assertion-free Tests
```javascript
// BAD: Test runs but doesn't verify anything
it('should process payment', async () => {
  await processPayment(paymentData); // No assertions!
});

// GOOD: Verifies behavior
it('should process payment', async () => {
  const result = await processPayment(paymentData);
  expect(result.status).toBe('success');
  expect(mockPaymentGateway.charge).toHaveBeenCalledWith(paymentData);
});
```

### 🚩 Red Flag #2: Testing Mock Implementation
```javascript
// BAD: Just testing the mock
it('should fetch user', async () => {
  mockDb.findUser.mockResolvedValue({ id: 1, name: 'Test' });
  const user = await mockDb.findUser(1);
  expect(user.name).toBe('Test'); // You're testing the mock!
});

// GOOD: Testing actual code
it('should fetch and format user', async () => {
  mockDb.findUser.mockResolvedValue({ id: 1, name: 'Test' });
  const formatted = await getUserDisplayName(1);
  expect(formatted).toBe('Test (ID: 1)'); // Testing your code
});
```

### 🚩 Red Flag #3: Only Testing Happy Path
```javascript
// INCOMPLETE: Only success case
it('should create user', async () => {
  const user = await createUser(validData);
  expect(user.id).toBeDefined();
});

// COMPLETE: Also tests failures
it('should reject invalid email', async () => {
  await expect(createUser({ email: 'invalid' }))
    .rejects.toThrow('Invalid email format');
});
```

### 🚩 Red Flag #4: Brittle Tests
```javascript
// BAD: Breaks on any UI change
expect(container.innerHTML).toBe('<div class="user"><span>John</span></div>');

// GOOD: Tests behavior, not structure
expect(screen.getByText('John')).toBeInTheDocument();
```

---

## Testing ROI - Where to Focus First

Not all code needs equal testing. Focus on:

### High ROI (Test These Thoroughly) ✅
- Authentication/authorization logic
- Payment processing
- Data validation
- Critical business workflows
- Security-sensitive code
- Bug-prone areas (check git history)

### Medium ROI (Test Reasonably) ⚖️
- Database operations
- API endpoints
- State management
- Error handling
- External integrations

### Low ROI (Test Lightly) ⬇️
- UI presentation logic
- Configuration files
- Type definitions
- Simple getters/setters
- Trivial utilities

---

## Quick Reference: Test Naming

```javascript
// Pattern: should [expected behavior] when [condition]

describe('UserAuthentication', () => {
  it('should return JWT token when credentials are valid', () => {});
  it('should return 401 when credentials are invalid', () => {});
  it('should return 429 when rate limit exceeded', () => {});
  it('should lock account after 5 failed attempts', () => {});
});

describe('ShoppingCart', () => {
  it('should calculate total with tax when items added', () => {});
  it('should apply discount when valid coupon code used', () => {});
  it('should throw error when adding out-of-stock item', () => {});
  it('should preserve cart when user logs in', () => {});
});
```

---

## Next Steps

1. **Week 1**: Set up testing infrastructure
   - Choose framework (Jest, pytest, etc.)
   - Configure coverage reporting
   - Set up CI/CD integration
   - Write first 10 critical tests

2. **Week 2-3**: Critical coverage
   - Test all authentication flows (100%)
   - Test core business logic (95%+)
   - Test data validation (95%+)

3. **Week 4+**: Expand coverage
   - Reach 80% overall coverage
   - Add integration tests
   - Add E2E tests for critical flows
   - Set up mutation testing

4. **Ongoing**: Maintain quality
   - Review coverage in PRs
   - Add tests for new features
   - Refactor tests as code evolves
   - Monitor flaky tests

---

## Resources

- Full strategy: See `TEST_COVERAGE_STRATEGY.md`
- Testing Library: https://testing-library.com/
- Jest: https://jestjs.io/
- Pytest: https://pytest.org/
- Coverage tools: Codecov, Coveralls, SonarQube

---

**Remember**: Start small, test critical paths first, and build coverage incrementally. Perfect is the enemy of good!

# Test Claims Feature

Run all tests for the claims feature module and report detailed results.

## Instructions

1. **Navigate to Frontend**
   ```bash
   cd frontend
   ```

2. **Run Claims Tests**
   ```bash
   npm test -- --include='**/claims/**/*.spec.ts' --watch=false
   ```

3. **Analyze Results**
   - Count total tests
   - Count passing tests
   - Count failing tests
   - Note any skipped tests

4. **Report Failures**
   If any tests fail:
   - Show test names
   - Show error messages
   - Show stack traces for first 3 failures
   - Suggest potential fixes

5. **Check Coverage**
   ```bash
   npm test -- --include='**/claims/**/*.spec.ts' --code-coverage --watch=false
   ```

   Report:
   - Line coverage %
   - Branch coverage %
   - Function coverage %
   - Statement coverage %

6. **Identify Missing Tests**
   - Check for untested files in claims module
   - Suggest tests to add if coverage < 80%

## Success Criteria

- ✅ All tests pass
- ✅ Coverage > 80% for:
  - Lines
  - Branches
  - Functions
  - Statements
- ✅ No skipped tests
- ✅ No console errors or warnings

## Output Format

```markdown
## Claims Feature Test Results

### Summary
- Total Tests: X
- Passing: X ✅
- Failing: X ❌
- Skipped: X ⚠️
- Duration: X.XXs

### Coverage
- Lines: XX%
- Branches: XX%
- Functions: XX%
- Statements: XX%

### Failed Tests
[If any failures, list them with error messages]

### Recommendations
[Suggestions for improving tests or fixing failures]
```

## Example Output

```markdown
## Claims Feature Test Results

### Summary
- Total Tests: 47
- Passing: 45 ✅
- Failing: 2 ❌
- Skipped: 0
- Duration: 12.34s

### Coverage
- Lines: 87%
- Branches: 82%
- Functions: 91%
- Statements: 87%

### Failed Tests

1. **ClaimFormComponent › should validate claim amount**
   ```
   Error: Expected 'Invalid amount' but got undefined
   ```
   Fix: Add validation message for amount field

2. **ClaimService › should handle API errors**
   ```
   Error: Cannot read property 'status' of undefined
   ```
   Fix: Add null check for error response

### Recommendations
- ✅ Coverage is above 80% threshold
- ⚠️  Add tests for error scenarios in ClaimFormComponent
- ⚠️  Consider adding integration tests for claim submission flow
```

## Error Handling

- If npm test fails: Check if dependencies are installed
- If no tests found: Verify glob pattern matches test files
- If coverage command fails: Check if coverage is configured in angular.json

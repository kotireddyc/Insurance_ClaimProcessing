# Review Pull Request

Perform comprehensive code review of a GitHub pull request.

## Usage

```
/review-pr <pr-number>
```

Example: `/review-pr 123`

## Instructions

1. **Fetch PR Details**
   ```bash
   gh pr view <pr-number> --json title,body,author,files,additions,deletions,reviews
   ```

2. **Get Changed Files**
   ```bash
   gh pr diff <pr-number>
   ```

3. **Review Checklist**

   Check for each item:

   ### Code Quality
   - [ ] Follows project coding standards
   - [ ] Variable names are descriptive
   - [ ] No code duplication
   - [ ] Functions are small and focused
   - [ ] Complex logic is commented
   - [ ] No console.log or debug statements

   ### Testing
   - [ ] New code has unit tests
   - [ ] Existing tests still pass
   - [ ] Test coverage > 80%
   - [ ] Edge cases are tested
   - [ ] Integration tests if needed

   ### TypeScript/Angular (if applicable)
   - [ ] No `any` types used
   - [ ] Proper type annotations
   - [ ] OnPush change detection used
   - [ ] No memory leaks (unsubscribed observables)
   - [ ] Proper error handling

   ### Java/Spring Boot (if applicable)
   - [ ] Proper exception handling
   - [ ] No null pointer risks
   - [ ] Proper logging
   - [ ] Input validation
   - [ ] Database transactions handled

   ### Security
   - [ ] No hardcoded secrets or API keys
   - [ ] Input sanitization present
   - [ ] SQL injection prevention
   - [ ] XSS prevention
   - [ ] Proper authentication/authorization

   ### Performance
   - [ ] No N+1 query problems
   - [ ] Proper database indexing
   - [ ] Efficient algorithms
   - [ ] No unnecessary API calls
   - [ ] Lazy loading implemented where needed

   ### Documentation
   - [ ] README updated if needed
   - [ ] API docs updated
   - [ ] Code comments for complex logic
   - [ ] CHANGELOG updated

   ### Git
   - [ ] Clean commit history
   - [ ] Meaningful commit messages
   - [ ] No merge conflicts
   - [ ] Follows branch naming convention

4. **Identify Issues**

   Categorize by severity:
   - 🔴 **Critical**: Must fix before merge (security, bugs, breaking changes)
   - 🟡 **Major**: Should fix (performance, maintainability)
   - 🔵 **Minor**: Nice to have (style, naming)
   - 💡 **Suggestion**: Optional improvements

5. **Generate Review**

   Create detailed review with:
   - Summary of changes
   - Strengths (positive feedback)
   - Issues found (with line numbers if possible)
   - Suggestions for improvement
   - Testing recommendations
   - Final recommendation (Approve / Request Changes / Comment)

## Output Format

```markdown
# PR Review: [PR Title]

**Author**: [Author name]
**PR**: #[number]
**Files Changed**: X
**+**: X lines | **-**: X lines

---

## Summary

[Brief overview of what this PR does]

---

## ✅ Strengths

- [List positive aspects of the PR]
- Well-structured code
- Comprehensive tests
- Good documentation

---

## 🔍 Issues Found

### 🔴 Critical

1. **Security**: API key exposed in configuration file
   - File: `src/config/api.ts`
   - Fix: Move to environment variables

2. **Bug**: Null pointer exception risk
   - File: `src/services/claim.service.ts:45`
   - Fix: Add null check before accessing property

### 🟡 Major

1. **Performance**: N+1 query problem in claim fetching
   - File: `src/services/claim.repository.ts:78`
   - Fix: Use JOIN or batch loading

2. **Testing**: Missing unit tests for validation logic
   - File: `src/validators/claim.validator.ts`
   - Fix: Add tests for all validation rules

### 🔵 Minor

1. **Style**: Inconsistent naming convention
   - File: `src/components/claim-form.component.ts:23`
   - Fix: Rename `claimData` to `claim` for consistency

2. **Documentation**: Missing JSDoc for public method
   - File: `src/services/claim.service.ts:12`
   - Fix: Add JSDoc describing parameters and return value

---

## 💡 Suggestions

1. **Refactoring**: Consider extracting validation logic into separate service
   - Would improve testability and reusability

2. **Performance**: Cache API responses for claims list
   - Could significantly improve page load time

3. **UX**: Add loading indicator during claim submission
   - Improves user experience

---

## 🧪 Testing Recommendations

- [ ] Test with empty/null inputs
- [ ] Test with maximum length inputs
- [ ] Test concurrent submissions
- [ ] Test error handling when API is down
- [ ] Test with various user roles

---

## 📊 Metrics

- Test Coverage: 85% ✅
- Lint Errors: 2 ⚠️
- Build Status: Passing ✅
- Estimated Review Time: 45 minutes

---

## 📝 Recommendation

**🟡 Request Changes**

This PR has good structure and mostly clean code, but there are 2 critical issues that must be addressed:

1. Security: API key exposure
2. Bug: Null pointer risk

Once these are fixed, this should be good to merge.

Please also consider addressing the major performance issue with N+1 queries, as this could impact production performance.

---

## 🎯 Next Steps

1. Fix critical issues
2. Add missing unit tests
3. Address N+1 query problem
4. Update PR and request re-review
```

## Tips

- Be constructive and specific
- Point to exact file and line numbers
- Suggest concrete fixes
- Balance criticism with positive feedback
- Consider the context (urgent hotfix vs new feature)
- Check if CI/CD passes

## Error Handling

- If PR not found: Verify PR number is correct
- If gh CLI not installed: Suggest installation
- If not authenticated: Run `gh auth login`
- If permission denied: User may not have access to repo

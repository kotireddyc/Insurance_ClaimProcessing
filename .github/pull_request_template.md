## 📝 Description

<!-- Provide a brief description of the changes in this PR -->

## 🎯 Type of Change

<!-- Mark the relevant option with an "x" -->

- [ ] 🐛 Bug fix (non-breaking change that fixes an issue)
- [ ] ✨ New feature (non-breaking change that adds functionality)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📚 Documentation update
- [ ] 🎨 Code refactoring (no functional changes)
- [ ] ⚡ Performance improvement
- [ ] ✅ Test updates
- [ ] 🔧 Configuration changes
- [ ] ⬆️ Dependency updates

## 🔗 Related Issues

<!-- Link to related issues -->
Closes #<issue_number>
Relates to #<issue_number>

## 🚀 Changes Made

<!-- List the specific changes made in this PR -->

### Frontend Changes
-
-

### Backend Changes
-
-

### Database Changes
- [ ] Schema changes
- [ ] Migration scripts included
- [ ] No database changes

## 📸 Screenshots (if applicable)

<!-- Add screenshots for UI changes -->

### Before
<!-- Screenshot of the UI before changes -->

### After
<!-- Screenshot of the UI after changes -->

## ✅ Checklist

### Code Quality
- [ ] Code follows the project's style guidelines
- [ ] Self-review of code completed
- [ ] Code is properly commented, particularly in complex areas
- [ ] No console.log or debug statements left in code
- [ ] No commented-out code

### Testing
- [ ] Unit tests added/updated and passing
- [ ] Integration tests added/updated (if applicable)
- [ ] E2E tests added/updated (if applicable)
- [ ] Manual testing completed
- [ ] All existing tests pass

### Frontend Specific (Angular)
- [ ] Components are standalone (if Angular 16+)
- [ ] Proper change detection strategy used
- [ ] No memory leaks (subscriptions cleaned up)
- [ ] Accessibility (a11y) considered
- [ ] Responsive design tested
- [ ] Browser compatibility checked (Chrome, Firefox, Edge, Safari)

### Backend Specific (NestJS)
- [ ] DTOs validated with class-validator
- [ ] Proper error handling implemented
- [ ] API documentation updated (Swagger)
- [ ] Database transactions handled correctly
- [ ] Security best practices followed

### Insurance Claims Specific
- [ ] Claims workflow tested end-to-end
- [ ] HIPAA compliance maintained (if applicable)
- [ ] Data validation for claims forms
- [ ] Status transitions work correctly
- [ ] Authentication/authorization verified

### Documentation
- [ ] README updated (if needed)
- [ ] API documentation updated
- [ ] Comments added for complex logic
- [ ] CHANGELOG updated (for releases)

### CI/CD
- [ ] All GitHub Actions workflows pass
- [ ] No build warnings
- [ ] Bundle size acceptable (frontend)
- [ ] No security vulnerabilities introduced

## 🧪 Testing Instructions

<!-- Provide step-by-step instructions for testing this PR -->

### Setup
```bash
# Commands to set up testing environment

```

### Test Steps
1.
2.
3.

### Expected Results
-
-

## 📊 Performance Impact

<!-- Describe any performance implications -->

- [ ] No performance impact
- [ ] Performance improved
- [ ] Performance degraded (explain why this is acceptable)

**Details:**
<!-- Bundle size, load time, API response time, etc. -->

## 🔒 Security Considerations

<!-- List any security implications -->

- [ ] No security impact
- [ ] Security vulnerability fixed
- [ ] New security measures added
- [ ] Requires security review

**Details:**


## 🚧 Breaking Changes

<!-- If this is a breaking change, describe the impact and migration path -->

- [ ] No breaking changes
- [ ] Breaking changes (describe below)

**Migration Path:**


## 📋 Deployment Notes

<!-- Any special deployment considerations -->

- [ ] No special deployment steps
- [ ] Requires environment variable changes
- [ ] Requires database migration
- [ ] Requires dependency updates

**Deployment Steps:**
```bash
# Commands needed for deployment

```

## 🔄 Rollback Plan

<!-- How to rollback if issues occur in production -->

**Rollback Steps:**
```bash
# Commands to rollback changes

```

## 👀 Reviewers

<!-- Tag specific people for review -->
@team-lead @tech-lead

## 📝 Additional Notes

<!-- Any additional information for reviewers -->


---

## Review Checklist (for Reviewers)

- [ ] Code is well-structured and maintainable
- [ ] Tests adequately cover new functionality
- [ ] Documentation is clear and complete
- [ ] No obvious security issues
- [ ] Performance is acceptable
- [ ] UI/UX is intuitive (for frontend changes)
- [ ] API design is RESTful (for backend changes)
- [ ] Error handling is comprehensive
- [ ] Insurance claims workflow not broken

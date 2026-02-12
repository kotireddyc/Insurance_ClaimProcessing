---
skill: angular-upgrade-dependencies
description: Upgrade Angular dependencies from 16 to 19 incrementally
tags: [angular, angular19, upgrade, dependencies, npm]
---

# Angular Dependencies Upgrade (16 → 19)

Safely upgrade Angular core dependencies and related packages from version 16 to 19 using an incremental approach (16→17→18→19).

## Objective

Upgrade all Angular-related dependencies to version 19 with validation at each major version step.

## Pre-Flight Checks

Before starting, verify:

```bash
# 1. Node.js version (MUST be 20.11+ or 22+)
node --version

# 2. npm version (should be 10+)
npm --version

# 3. Git status (should be clean or committed)
cd frontend && git status

# 4. Current Angular version
ng version
```

**⛔ STOP if:**
- Node.js < 20.11
- Git working directory is dirty
- Tests are currently failing

## Execution Steps

### Step 0: Create Backup

```bash
# Navigate to frontend
cd frontend

# Commit current state
git add .
git commit -m "chore: pre-Angular 19 upgrade baseline"

# Create backup tag
git tag angular-16-baseline
git push origin angular-16-baseline

# Create feature branch
git checkout -b feature/upgrade-angular-19
```

### Step 1: Establish Baseline

```bash
# Run tests and record results
npm test -- --watch=false

# Build production and note bundle sizes
npm run build -- --configuration production

# Record bundle sizes
ls -lh dist/claim-management-frontend/
```

**Document baseline metrics:**
- Tests passing: [X/Y]
- Main bundle size: [SIZE]
- Build time: [TIME]

### Step 2: Clean Installation

```bash
# Remove node_modules and lock file
rm -rf node_modules package-lock.json

# Fresh install
npm install

# Verify clean install works
npm run build
npm test -- --watch=false
```

### Step 3: Upgrade to Angular 17

**Why incremental?** Each major version has migration scripts that handle breaking changes automatically. Jumping straight to 19 skips these migrations.

```bash
# Update Angular to version 17
ng update @angular/core@17 @angular/cli@17
```

**Review migration output:**
- Read any `MIGRATION.md` files created
- Note automatic code transformations
- Check for deprecation warnings

**Update Angular Material:**
```bash
ng update @angular/material@17
```

**Install dependencies:**
```bash
npm install
```

**Test the upgrade:**
```bash
# Build
npm run build

# Run tests
npm test -- --watch=false

# Start dev server
npm start
```

**Manual verification:**
1. Open http://localhost:4200
2. Test login (admin/password)
3. Check dashboard loads
4. Verify charts render
5. Test claim creation (all 3 steps)
6. Check claims list

**If issues occur:**
- Review console errors
- Fix TypeScript errors
- Update deprecated APIs
- Fix failing tests

**Commit Angular 17:**
```bash
git add .
git commit -m "chore: upgrade to Angular 17

- Update @angular/core to 17.x
- Update @angular/cli to 17.x
- Update @angular/material to 17.x
- Fix breaking changes and deprecations
- All tests passing
"
```

### Step 4: Upgrade to Angular 18

```bash
# Update Angular to version 18
ng update @angular/core@18 @angular/cli@18

# Update Angular Material
ng update @angular/material@18

# Install dependencies
npm install

# Build and test
npm run build
npm test -- --watch=false

# Manual testing
npm start
```

**Angular 18 new features:**
- Improved Signals API
- Better control flow syntax
- Enhanced developer experience

**Test claims workflow:**
- Login/logout
- Dashboard with charts
- Create claim
- View/edit claims
- Status updates

**Commit Angular 18:**
```bash
git add .
git commit -m "chore: upgrade to Angular 18

- Update @angular/core to 18.x
- Update @angular/cli to 18.x
- Update @angular/material to 18.x
- Apply automatic migrations
- All tests passing
"
```

### Step 5: Upgrade to Angular 19 (Target Version)

```bash
# Update Angular to version 19
ng update @angular/core@19 @angular/cli@19

# Update Angular Material
ng update @angular/material@19

# Install dependencies
npm install
```

**Angular 19 features:**
- Stable Signals API
- Incremental hydration
- Zoneless support
- Improved performance

**Update TypeScript to 5.5:**

Edit `package.json`:
```json
{
  "devDependencies": {
    "typescript": "~5.5.0"
  }
}
```

Run:
```bash
npm install
```

**Update zone.js:**

Edit `package.json`:
```json
{
  "dependencies": {
    "zone.js": "~0.14.0"
  }
}
```

Run:
```bash
npm install
```

**Build and test:**
```bash
# Clear cache
rm -rf .angular

# Build
npm run build -- --configuration production

# Run tests
npm test -- --watch=false
```

**Verify claims application:**
```bash
npm start
```

**Manual Testing Checklist:**
- [ ] Login page loads
- [ ] Login with admin/password works
- [ ] Dashboard KPI cards display
- [ ] Charts render (Chart.js)
- [ ] Create claim button works
- [ ] Claim creation step 1 (details)
- [ ] Claim creation step 2 (review)
- [ ] Claim creation step 3 (submit)
- [ ] Claims list loads
- [ ] Claims table sorting works
- [ ] Claim detail page loads
- [ ] Status timeline displays
- [ ] Logout works
- [ ] No console errors

**Commit Angular 19:**
```bash
git add .
git commit -m "chore: upgrade to Angular 19

- Update @angular/core to 19.x
- Update @angular/cli to 19.x
- Update @angular/material to 19.x
- Update TypeScript to 5.5.x
- Update zone.js to 0.14.x
- All tests passing
- Claims workflow verified
"
```

### Step 6: Update Third-Party Dependencies

**Update Chart.js and ng2-charts:**

Check ng2-charts compatibility:
```bash
npm info ng2-charts
```

**If compatible:**
```bash
npm install ng2-charts@latest
npm install chart.js@latest
```

**If ng2-charts NOT compatible with Angular 19:**

**Option A: Migrate to ngx-charts**
```bash
npm uninstall ng2-charts chart.js
npm install @swimlane/ngx-charts
```
Then update components to use ngx-charts API.

**Option B: Use Chart.js directly**
```bash
npm uninstall ng2-charts
npm install chart.js@latest
```
Then update components to use Chart.js native API.

**Update other dependencies:**
```bash
# Update RxJS if needed
npm install rxjs@latest

# Update tslib
npm install tslib@latest
```

**Test after each library update:**
```bash
npm run build
npm test -- --watch=false
npm start  # Manual testing
```

### Step 7: Update Dev Dependencies

```bash
# Update testing tools
npm install --save-dev @types/jasmine@latest
npm install --save-dev jasmine-core@latest
npm install --save-dev karma@latest
npm install --save-dev karma-jasmine@latest
npm install --save-dev karma-chrome-launcher@latest
npm install --save-dev karma-coverage@latest
npm install --save-dev @types/node@latest
```

**Build and test:**
```bash
npm run build
npm test -- --watch=false
```

**Commit dependency updates:**
```bash
git add .
git commit -m "chore: update third-party dependencies

- Update ng2-charts to [version] (or migrated to alternative)
- Update chart.js to latest
- Update testing dependencies
- All tests passing
"
```

### Step 8: Update Configuration Files

**Update tsconfig.json for Angular 19:**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "lib": ["ES2022", "dom"],
    "useDefineForClassFields": false,
    "strict": true,
    "strictNullChecks": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  }
}
```

**Check angular.json for optimizations:**

Ensure production build has:
```json
{
  "configurations": {
    "production": {
      "optimization": true,
      "outputHashing": "all",
      "sourceMap": false,
      "namedChunks": false,
      "extractLicenses": true,
      "vendorChunk": false,
      "buildOptimizer": true,
      "budgets": [
        {
          "type": "initial",
          "maximumWarning": "500kb",
          "maximumError": "1mb"
        }
      ]
    }
  }
}
```

### Step 9: Handle Common Issues

**Issue: TypeScript Errors**

```typescript
// If you see: Property 'x' has no initializer
class MyComponent {
  // Old (may error in strict mode)
  myProperty: string;

  // Fix 1: Initialize
  myProperty: string = '';

  // Fix 2: Make optional
  myProperty?: string;

  // Fix 3: Use definite assignment
  myProperty!: string;
}
```

**Issue: ViewChild Changes**

```typescript
// Angular 19 - may need explicit types
@ViewChild('myElement') myElement!: ElementRef;
```

**Issue: npm Peer Dependency Conflicts**

```bash
# If you see peer dependency warnings
npm install --legacy-peer-deps

# Or force installation
npm install --force
```

**Issue: Tests Failing**

```typescript
// Update TestBed for standalone components
TestBed.configureTestingModule({
  imports: [MyStandaloneComponent],  // Not 'declarations'
  providers: [...]
});
```

**Issue: Build Errors**

```bash
# Clear Angular cache
rm -rf .angular

# Clear node_modules
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### Step 10: Performance Validation

**Compare before/after:**

```bash
# Build production
npm run build -- --configuration production

# Check bundle sizes
ls -lh dist/claim-management-frontend/

# Compare to baseline from Step 1
```

**Expected results:**
- Bundle size: Same or smaller (Angular 19 has better tree-shaking)
- Build time: Similar or faster
- Runtime performance: Same or better

**Run Lighthouse audit:**
```bash
# Build and serve
npm run build -- --configuration production
npx http-server dist/claim-management-frontend -p 8080

# Open Chrome DevTools > Lighthouse
# Run audit on http://localhost:8080
```

### Step 11: Update Documentation

**Update README.md:**

```markdown
## Prerequisites
- Node.js 20.11+ or 22+ (LTS)
- npm 10+
- Angular CLI 19+

## Frontend Setup
\`\`\`bash
cd frontend
npm install
ng serve
\`\`\`

## Tech Stack
- **Angular**: 19.x
- **Angular Material**: 19.x
- **TypeScript**: 5.5.x
- **RxJS**: 7.8+
- **Chart.js**: [version]
- **Node.js**: 20.11+ or 22+
\`\`\`
```

**Create CHANGELOG.md:**

```markdown
# Changelog

## [2.0.0] - YYYY-MM-DD

### Changed
- ⬆️ Upgraded Angular from 16.2.12 to 19.x.x
- ⬆️ Upgraded Angular Material from 16.2.14 to 19.x.x
- ⬆️ Upgraded TypeScript from 5.1.0 to 5.5.x
- ⬆️ Updated zone.js from 0.13.0 to 0.14.x
- ⬆️ Updated ng2-charts to [version] (or migrated to [alternative])

### Added
- ✨ Support for Angular 19 features (Signals, new control flow)
- 📦 Improved bundle size and performance

### Breaking Changes
- ⚠️ Node.js 20.11+ or 22+ now required
- ⚠️ TypeScript 5.5+ now required

### Migration Notes
- Update Node.js before installing dependencies
- Run `npm install` to update all dependencies
- If using ng2-charts, [migration notes if applicable]
```

**Commit documentation:**
```bash
git add .
git commit -m "docs: update for Angular 19

- Update README with new prerequisites
- Add CHANGELOG for version 2.0.0
- Document breaking changes
"
```

### Step 12: Final Validation

**Complete testing checklist:**

#### Automated Tests
- [ ] `npm test` - all tests pass
- [ ] `npm run build` - production build succeeds
- [ ] No TypeScript errors
- [ ] No console warnings in dev mode

#### Manual Testing - Authentication
- [ ] Navigate to http://localhost:4200
- [ ] Login page displays correctly
- [ ] Login with admin/password succeeds
- [ ] JWT token stored in localStorage
- [ ] Protected routes require login
- [ ] Logout clears token and redirects

#### Manual Testing - Dashboard
- [ ] Dashboard loads after login
- [ ] All 4 KPI cards display (Total, Pending, Approved, Rejected)
- [ ] Chart.js doughnut chart renders
- [ ] Chart shows correct data
- [ ] Chart is interactive (hover, click)
- [ ] Financial summary displays

#### Manual Testing - Claims Workflow
- [ ] Click "Create Claim" button
- [ ] Step 1: Fill claim details form
  - [ ] Form validation works
  - [ ] Required fields enforced
  - [ ] Date picker works
  - [ ] Amount validation works
- [ ] Step 2: Review shows entered data
  - [ ] All details displayed correctly
  - [ ] Back button works
- [ ] Step 3: Submit claim
  - [ ] Success message displays
  - [ ] Redirects to claims list
  - [ ] New claim appears in list

#### Manual Testing - Claims List
- [ ] Claims list loads
- [ ] Material table displays
- [ ] All columns visible (ID, Type, Amount, Status, Date)
- [ ] Sorting works (click column headers)
- [ ] Filtering works (if implemented)
- [ ] Click claim row navigates to detail

#### Manual Testing - Claim Detail
- [ ] Claim detail page loads
- [ ] All claim information displays
- [ ] Status timeline/stepper shows
- [ ] Back button returns to list

#### Manual Testing - UI/UX
- [ ] Angular Material theme looks correct
- [ ] Colors and styling preserved
- [ ] Responsive design works (resize browser)
- [ ] No layout issues
- [ ] Loading states work
- [ ] Error states work (test with network offline)

#### Browser Compatibility
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Edge (latest)
- [ ] Safari (latest) - if available

#### Performance
- [ ] Page load time acceptable (< 3 seconds)
- [ ] Navigation is smooth
- [ ] No lag when interacting with forms
- [ ] Charts render quickly
- [ ] Bundle size not increased > 10%

### Step 13: Create Pull Request (if using)

```bash
# Push feature branch
git push origin feature/upgrade-angular-19

# Create PR (if using GitHub)
gh pr create --title "Upgrade Angular 16 to 19" --body "$(cat <<'EOF'
## Summary
Upgraded the Insurance ClaimProcessing application from Angular 16.2.12 to Angular 19.x.

## Changes
- ✅ Incremental upgrade: 16 → 17 → 18 → 19
- ✅ Updated Angular Material to 19.x
- ✅ Updated TypeScript to 5.5.x
- ✅ Updated zone.js to 0.14.x
- ✅ Updated third-party dependencies
- ✅ All tests passing
- ✅ Claims workflow validated

## Breaking Changes
- Node.js 20.11+ or 22+ now required
- TypeScript 5.5+ required

## Testing Done
- ✅ All automated tests passing
- ✅ Manual testing of full claims workflow
- ✅ Dashboard charts verified
- ✅ Authentication flow tested
- ✅ Cross-browser testing completed

## Deployment Notes
- Update Node.js to 20.11+ before deploying
- Run \`npm install\` to update dependencies
- No database changes required
- No API changes required

## Screenshots
[Add before/after screenshots if relevant]

---
Generated with Claude Code 🤖
EOF
)"
```

## Final Package.json (Expected)

After successful upgrade, `frontend/package.json` should look like:

```json
{
  "name": "claim-management-frontend",
  "version": "2.0.0",
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test",
    "lint": "ng lint"
  },
  "private": true,
  "dependencies": {
    "@angular/animations": "^19.x.x",
    "@angular/cdk": "^19.x.x",
    "@angular/common": "^19.x.x",
    "@angular/compiler": "^19.x.x",
    "@angular/core": "^19.x.x",
    "@angular/forms": "^19.x.x",
    "@angular/material": "^19.x.x",
    "@angular/platform-browser": "^19.x.x",
    "@angular/platform-browser-dynamic": "^19.x.x",
    "@angular/router": "^19.x.x",
    "chart.js": "^4.x.x",
    "ng2-charts": "^x.x.x",  // or alternative
    "rxjs": "~7.8.0",
    "tslib": "^2.6.0",
    "zone.js": "~0.14.0"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "^19.x.x",
    "@angular/cli": "^19.x.x",
    "@angular/compiler-cli": "^19.x.x",
    "@types/jasmine": "~5.1.0",
    "@types/node": "^20.0.0",
    "jasmine-core": "~5.1.0",
    "karma": "~6.4.0",
    "karma-chrome-launcher": "~3.2.0",
    "karma-coverage": "~2.2.0",
    "karma-jasmine": "~5.1.0",
    "karma-jasmine-html-reporter": "~2.1.0",
    "typescript": "~5.5.0"
  }
}
```

## Rollback Procedure

If critical issues occur:

```bash
# Option 1: Reset to baseline tag
git reset --hard angular-16-baseline
npm install
npm start

# Option 2: Reset to specific commit
git log --oneline
git reset --hard <commit-hash>
npm install
npm start

# Option 3: Revert specific commits
git revert <commit-hash>
npm install
npm start
```

## Success Criteria

✅ **All checks must pass:**

- [ ] Angular version is 19.x (`ng version`)
- [ ] TypeScript version is 5.5.x
- [ ] `npm run build` succeeds
- [ ] `npm test` all tests pass
- [ ] Application runs without errors (`npm start`)
- [ ] Login/logout works
- [ ] Dashboard displays with charts
- [ ] Claims creation wizard works (all 3 steps)
- [ ] Claims list displays and functions
- [ ] Claim details display correctly
- [ ] No console errors in browser
- [ ] Bundle size maintained or reduced
- [ ] Documentation updated
- [ ] Changes committed to Git

## Post-Upgrade

After successful upgrade, consider:

1. **Run other modernization skills:**
   - `/angular-upgrade-control-flow` - Migrate to @if/@for
   - `/angular-upgrade-signals` - Adopt Signals API
   - `/angular-upgrade-inject` - Use inject() function

2. **Monitor in production:**
   - Watch for errors in error tracking
   - Monitor performance metrics
   - Gather user feedback

3. **Team training:**
   - Share Angular 19 new features
   - Update coding standards
   - Document lessons learned

## Important Notes

- ⚠️ **Incremental approach is critical** - don't skip versions
- ⚠️ **Test after EACH major version** - isolate issues early
- ⚠️ **ng2-charts compatibility** - investigate before starting
- ⚠️ **Node.js 20.11+ required** - upgrade environment first
- ⚠️ **Commit frequently** - small commits = easier rollback
- ⚠️ **Test claims workflow** - business-critical functionality

## Troubleshooting

### Build fails with "Cannot find module"
```bash
rm -rf node_modules package-lock.json .angular
npm install
npm run build
```

### Tests fail with "NullInjectorError"
```typescript
// Update TestBed for standalone components
TestBed.configureTestingModule({
  imports: [ComponentUnderTest],  // Use imports, not declarations
  providers: [...]
});
```

### Charts don't render
- Check ng2-charts Angular 19 compatibility
- Check browser console for Chart.js errors
- Verify chart.js is installed
- Consider migration to alternative

### Material theme looks broken
- Check for Material breaking changes
- Update theme imports
- Verify custom theme configuration
- Check component API changes

## Output

Provide summary:

```markdown
## Angular Upgrade Summary

### ✅ Upgrade Complete

**Versions:**
- Angular: 16.2.12 → 19.x.x
- Material: 16.2.14 → 19.x.x
- TypeScript: 5.1.0 → 5.5.x
- Node.js: [required version]

**Metrics:**
- Build time: [before] → [after]
- Bundle size: [before] → [after]
- Tests: [X/Y] passing

**Status:**
- ✅ All dependencies updated
- ✅ Build successful
- ✅ Tests passing
- ✅ Claims workflow validated
- ✅ Documentation updated

**Next Steps:**
1. Run `/angular-upgrade-control-flow` for modernization
2. Consider `/angular-upgrade-signals` for better reactivity
3. Full QA testing in staging environment
4. Deploy to production

**Issues Encountered:** [list any issues and resolutions]
```

---
skill: angular-upgrade-control-flow
description: Migrate to Angular 19 control flow syntax (@if, @for, @switch)
tags: [angular, angular19, control-flow, template-syntax, modernization]
---

# Migrate to New Control Flow Syntax

Migrate from legacy `*ngIf`, `*ngFor`, and `*ngSwitch` directives to the new Angular 19 control flow syntax (`@if`, `@for`, `@switch`).

## Why Migrate?

**Benefits of new control flow:**
- ⚡ **Better performance** - More efficient change detection
- 🎯 **Better type safety** - Improved type narrowing
- 📦 **Smaller bundles** - Better tree-shaking
- 🚀 **Improved DX** - Cleaner, more readable templates
- 🔮 **Future-proof** - This is the way forward for Angular

**Note:** Old syntax still works but is deprecated and will be removed in future Angular versions.

## Automatic Migration

Angular CLI provides automatic migration:

```bash
cd frontend

# Run automatic migration
ng generate @angular/core:control-flow

# This will:
# 1. Find all *ngIf, *ngFor, *ngSwitch in templates
# 2. Convert them to @if, @for, @switch
# 3. Update your files automatically
```

**Review the changes:**
- Check the migration output
- Review each changed file
- Test thoroughly

However, for **learning and control**, you can also migrate manually. This skill guides you through both approaches.

## Manual Migration Guide

### Step 1: Find All Usage

```bash
cd frontend

# Find *ngIf usage
grep -r "\*ngIf" src/app --include="*.html" | wc -l

# Find *ngFor usage
grep -r "\*ngFor" src/app --include="*.html" | wc -l

# Find *ngSwitch usage
grep -r "\*ngSwitch" src/app --include="*.html" | wc -l

# List all template files with old syntax
grep -r "\*ngIf\|\*ngFor\|\*ngSwitch" src/app --include="*.html" -l
```

### Step 2: Migration Patterns

#### Pattern 1: Simple *ngIf → @if

**Before:**
```html
<div *ngIf="isLoading">Loading...</div>

<div *ngIf="claims.length > 0">
  Found {{ claims.length }} claims
</div>

<div *ngIf="user">
  Welcome, {{ user.name }}!
</div>
```

**After:**
```html
@if (isLoading) {
  <div>Loading...</div>
}

@if (claims.length > 0) {
  <div>
    Found {{ claims.length }} claims
  </div>
}

@if (user) {
  <div>
    Welcome, {{ user.name }}!
  </div>
}
```

#### Pattern 2: *ngIf with else → @if @else

**Before:**
```html
<div *ngIf="isLoggedIn; else loginPrompt">
  <p>Welcome back!</p>
</div>
<ng-template #loginPrompt>
  <p>Please log in</p>
</ng-template>
```

**After:**
```html
@if (isLoggedIn) {
  <div>
    <p>Welcome back!</p>
  </div>
} @else {
  <div>
    <p>Please log in</p>
  </div>
}
```

#### Pattern 3: *ngIf with as (variable assignment) → @if with as

**Before:**
```html
<div *ngIf="claims$ | async as claims">
  <p>Total claims: {{ claims.length }}</p>
</div>
```

**After:**
```html
@if (claims$ | async; as claims) {
  <div>
    <p>Total claims: {{ claims.length }}</p>
  </div>
}
```

#### Pattern 4: *ngFor → @for

**Before:**
```html
<div *ngFor="let claim of claims">
  {{ claim.id }} - {{ claim.amount }}
</div>

<tr *ngFor="let claim of claims; let i = index">
  <td>{{ i + 1 }}</td>
  <td>{{ claim.type }}</td>
</tr>

<mat-card *ngFor="let claim of claims; trackBy: trackByClaim">
  <mat-card-title>{{ claim.id }}</mat-card-title>
</mat-card>
```

**After:**
```html
@for (claim of claims; track claim.id) {
  <div>
    {{ claim.id }} - {{ claim.amount }}
  </div>
}

@for (claim of claims; track claim.id; let i = $index) {
  <tr>
    <td>{{ i + 1 }}</td>
    <td>{{ claim.type }}</td>
  </tr>
}

@for (claim of claims; track claim.id) {
  <mat-card>
    <mat-card-title>{{ claim.id }}</mat-card-title>
  </mat-card>
}
```

**Important:** `track` is **required** in `@for`. Use unique identifier like `id`.

#### Pattern 5: *ngFor with empty → @for @empty

**Before:**
```html
<div *ngFor="let claim of claims">
  {{ claim.id }}
</div>
<div *ngIf="claims.length === 0">
  No claims found
</div>
```

**After:**
```html
@for (claim of claims; track claim.id) {
  <div>
    {{ claim.id }}
  </div>
} @empty {
  <div>
    No claims found
  </div>
}
```

#### Pattern 6: *ngSwitch → @switch

**Before:**
```html
<div [ngSwitch]="claim.status">
  <p *ngSwitchCase="'approved'" class="approved">Approved</p>
  <p *ngSwitchCase="'pending'" class="pending">Pending</p>
  <p *ngSwitchCase="'rejected'" class="rejected">Rejected</p>
  <p *ngSwitchDefault>Unknown</p>
</div>
```

**After:**
```html
@switch (claim.status) {
  @case ('approved') {
    <p class="approved">Approved</p>
  }
  @case ('pending') {
    <p class="pending">Pending</p>
  }
  @case ('rejected') {
    <p class="rejected">Rejected</p>
  }
  @default {
    <p>Unknown</p>
  }
}
```

#### Pattern 7: Nested conditions

**Before:**
```html
<div *ngIf="isLoading">
  <p>Loading...</p>
</div>
<div *ngIf="!isLoading && error">
  <p>Error: {{ error }}</p>
</div>
<div *ngIf="!isLoading && !error">
  <div *ngFor="let claim of claims">
    {{ claim.id }}
  </div>
</div>
```

**After:**
```html
@if (isLoading) {
  <div>
    <p>Loading...</p>
  </div>
} @else if (error) {
  <div>
    <p>Error: {{ error }}</p>
  </div>
} @else {
  @for (claim of claims; track claim.id) {
    <div>
      {{ claim.id }}
    </div>
  }
}
```

### Step 3: Migrate Insurance ClaimProcessing Components

#### Component 1: Login Component

**File:** `src/app/features/login/login.component.html`

**Find patterns:**
```bash
grep -n "\*ng" src/app/features/login/login.component.html
```

**Likely contains:**
```html
<!-- Before -->
<div *ngIf="errorMessage" class="error">
  {{ errorMessage }}
</div>

<!-- After -->
@if (errorMessage) {
  <div class="error">
    {{ errorMessage }}
  </div>
}
```

#### Component 2: Dashboard Component

**File:** `src/app/features/dashboard/dashboard.component.html`

**Likely contains:**
```html
<!-- Before: Dashboard cards -->
<div *ngFor="let metric of metrics" class="metric-card">
  <mat-card>
    <mat-card-title>{{ metric.label }}</mat-card-title>
    <mat-card-content>{{ metric.value }}</mat-card-content>
  </mat-card>
</div>

<!-- After -->
@for (metric of metrics; track metric.label) {
  <div class="metric-card">
    <mat-card>
      <mat-card-title>{{ metric.label }}</mat-card-title>
      <mat-card-content>{{ metric.value }}</mat-card-content>
    </mat-card>
  </div>
}

<!-- Before: Loading state -->
<div *ngIf="isLoading">Loading dashboard...</div>
<div *ngIf="!isLoading">
  <!-- Dashboard content -->
</div>

<!-- After -->
@if (isLoading) {
  <div>Loading dashboard...</div>
} @else {
  <!-- Dashboard content -->
}
```

#### Component 3: Claims List Component

**File:** `src/app/features/claims/claims-list/claims-list.component.html`

**Likely contains:**
```html
<!-- Before: Claims table -->
<table mat-table [dataSource]="claims">
  <ng-container matColumnDef="id">
    <th mat-header-cell *matHeaderCellDef>ID</th>
    <td mat-cell *matCellDef="let claim">{{ claim.id }}</td>
  </ng-container>
  <!-- More columns -->
</table>

<div *ngIf="claims.length === 0">
  No claims found
</div>

<!-- After -->
<table mat-table [dataSource]="claims">
  <ng-container matColumnDef="id">
    <th mat-header-cell *matHeaderCellDef>ID</th>
    <td mat-cell *matCellDef="let claim">{{ claim.id }}</td>
  </ng-container>
  <!-- More columns -->
</table>

@if (claims.length === 0) {
  <div>
    No claims found
  </div>
}

<!-- Note: Material table cells keep *matCellDef (Material-specific directive) -->
```

**Important:** Material-specific directives like `*matHeaderCellDef` and `*matCellDef` should **NOT** be migrated. They are Angular Material directives, not control flow.

#### Component 4: Claim Create Component (Multi-step)

**File:** `src/app/features/claims/claim-create/claim-create.component.html`

**Likely contains:**
```html
<!-- Before: Stepper content -->
<mat-stepper>
  <mat-step>
    <ng-template matStepLabel>Claim Details</ng-template>
    <div *ngIf="claimForm">
      <!-- Form fields -->
    </div>
  </mat-step>

  <mat-step>
    <ng-template matStepLabel>Review</ng-template>
    <div *ngIf="claimForm.valid; else invalidForm">
      <!-- Review content -->
    </div>
    <ng-template #invalidForm>
      <p>Please complete all required fields</p>
    </ng-template>
  </mat-step>
</mat-stepper>

<!-- After -->
<mat-stepper>
  <mat-step>
    <ng-template matStepLabel>Claim Details</ng-template>
    @if (claimForm) {
      <div>
        <!-- Form fields -->
      </div>
    }
  </mat-step>

  <mat-step>
    <ng-template matStepLabel>Review</ng-template>
    @if (claimForm.valid) {
      <div>
        <!-- Review content -->
      </div>
    } @else {
      <p>Please complete all required fields</p>
    }
  </mat-step>
</mat-stepper>
```

#### Component 5: Claim Detail Component

**File:** `src/app/features/claims/claim-detail/claim-detail.component.html`

**Likely contains:**
```html
<!-- Before: Status timeline -->
<div *ngIf="claim$ | async as claim">
  <h2>Claim {{ claim.id }}</h2>

  <div [ngSwitch]="claim.status">
    <mat-chip *ngSwitchCase="'approved'" color="primary">Approved</mat-chip>
    <mat-chip *ngSwitchCase="'pending'" color="accent">Pending</mat-chip>
    <mat-chip *ngSwitchCase="'rejected'" color="warn">Rejected</mat-chip>
  </div>

  <div *ngFor="let document of claim.documents">
    {{ document.name }}
  </div>
</div>

<!-- After -->
@if (claim$ | async; as claim) {
  <div>
    <h2>Claim {{ claim.id }}</h2>

    @switch (claim.status) {
      @case ('approved') {
        <mat-chip color="primary">Approved</mat-chip>
      }
      @case ('pending') {
        <mat-chip color="accent">Pending</mat-chip>
      }
      @case ('rejected') {
        <mat-chip color="warn">Rejected</mat-chip>
      }
    }

    @for (document of claim.documents; track document.id) {
      <div>
        {{ document.name }}
      </div>
    }
  </div>
}
```

### Step 4: Migration Execution

**Option A: Automatic (Recommended)**

```bash
cd frontend

# Run Angular's automatic migration
ng generate @angular/core:control-flow

# Review changes
git diff

# Test the application
npm start
```

**Option B: Manual**

For each component template identified:

1. **Read the file**
   ```bash
   cat src/app/features/dashboard/dashboard.component.html
   ```

2. **Apply transformations** using the patterns above

3. **Save the file**

4. **Test the component** by running the app

5. **Repeat** for all templates

### Step 5: Handle Edge Cases

**Edge Case 1: Multiple structural directives**

**Before (Invalid - can't have two structural directives):**
```html
<div *ngIf="claim" *ngFor="let doc of claim.documents">
  {{ doc.name }}
</div>
```

This was always invalid. Correct approach:

**Before (Correct):**
```html
<div *ngIf="claim">
  <div *ngFor="let doc of claim.documents">
    {{ doc.name }}
  </div>
</div>
```

**After:**
```html
@if (claim) {
  @for (doc of claim.documents; track doc.id) {
    <div>
      {{ doc.name }}
    </div>
  }
}
```

**Edge Case 2: Complex expressions**

**Before:**
```html
<div *ngIf="(claims$ | async)?.length as count">
  Found {{ count }} claims
</div>
```

**After:**
```html
@if ((claims$ | async)?.length; as count) {
  <div>
    Found {{ count }} claims
  </div>
}
```

**Edge Case 3: trackBy functions**

**Before:**
```html
<div *ngFor="let claim of claims; trackBy: trackByClaim">
  {{ claim.id }}
</div>
```

```typescript
// Component
trackByClaim(index: number, claim: Claim): number {
  return claim.id;
}
```

**After:**
```html
@for (claim of claims; track claim.id) {
  <div>
    {{ claim.id }}
  </div>
}
```

**Note:** With new `@for`, you can directly use `track claim.id` instead of a trackBy function. The trackBy function is no longer needed for simple cases!

For complex tracking:
```html
@for (claim of claims; track trackByClaim($index, claim)) {
  <div>{{ claim.id }}</div>
}
```

### Step 6: Update Tests

**Before:**
```typescript
it('should display loading message', () => {
  component.isLoading = true;
  fixture.detectChanges();
  const compiled = fixture.nativeElement;
  expect(compiled.querySelector('.loading')).toBeTruthy();
});
```

**After:** (Same - no changes needed in tests)

Tests should still work as the component behavior hasn't changed, only the template syntax.

### Step 7: Build and Test

```bash
# Build the application
npm run build

# Run tests
npm test -- --watch=false

# Start dev server
npm start

# Manual testing
# - Navigate through all pages
# - Verify conditional content displays correctly
# - Verify lists render correctly
# - Check empty states
# - Test all user flows
```

**Testing Checklist:**

#### Login Page
- [ ] Error message displays when login fails
- [ ] Success message displays (if any)
- [ ] Form validation messages show/hide

#### Dashboard
- [ ] All 4 KPI metric cards display
- [ ] Chart renders
- [ ] Loading state shows (if applicable)
- [ ] Empty state shows if no data

#### Claims List
- [ ] Claims table displays all rows
- [ ] Empty state shows when no claims
- [ ] Loading state works
- [ ] Each claim row displays correctly

#### Claim Create (Multi-step)
- [ ] All 3 steps display
- [ ] Conditional validation messages work
- [ ] Review step shows entered data
- [ ] Success/error states work

#### Claim Detail
- [ ] Claim details display
- [ ] Status chip shows correctly (switch statement)
- [ ] Documents list displays
- [ ] Empty documents state works

### Step 8: Performance Validation

**Before/After Comparison:**

```bash
# Build production
npm run build -- --configuration production

# Check bundle size
ls -lh dist/claim-management-frontend/

# Compare to baseline (should be same or smaller)
```

**Expected improvements:**
- Slightly smaller bundle (better tree-shaking)
- Potentially faster change detection
- Better runtime performance

### Step 9: Commit Changes

```bash
git add .
git commit -m "refactor: migrate to Angular 19 control flow syntax

- Migrate *ngIf to @if/@else
- Migrate *ngFor to @for with track
- Migrate *ngSwitch to @switch/@case
- Simplify nested conditions
- Add @empty for empty lists

Components updated:
- Login component
- Dashboard component
- Claims list component
- Claim create component
- Claim detail component

Benefits:
- Better performance
- Improved type safety
- Cleaner template syntax
- Future-proof code

All tests passing. Claims workflow verified.
"
```

## Validation Checklist

- [ ] All `*ngIf` migrated to `@if`
- [ ] All `*ngFor` migrated to `@for` with `track`
- [ ] All `*ngSwitch` migrated to `@switch`
- [ ] No remaining `*ng` directives (except Material-specific)
- [ ] Build succeeds: `npm run build`
- [ ] Tests pass: `npm test`
- [ ] Application runs: `npm start`
- [ ] All pages display correctly
- [ ] All conditional logic works
- [ ] All lists render correctly
- [ ] Empty states display
- [ ] Bundle size maintained or reduced

## Common Issues

**Issue: "track is required"**
```html
<!-- Error -->
@for (claim of claims) {
  <div>{{ claim.id }}</div>
}

<!-- Fix: Add track -->
@for (claim of claims; track claim.id) {
  <div>{{ claim.id }}</div>
}
```

**Issue: "Unexpected token @"**
- You're using Angular < 17
- Ensure you've upgraded to Angular 19
- Check `@angular/core` version in package.json

**Issue: "Property 'length' does not exist"**
- Type narrowing issue
- Use proper types or null checks

**Issue: Material directives not working**
```html
<!-- Keep Material-specific directives as-is -->
<td mat-cell *matCellDef="let element">{{ element.id }}</td>
```

Don't change Material's structural directives.

## Success Criteria

✅ Migration complete when:
- Zero `*ngIf`, `*ngFor`, `*ngSwitch` in templates (except Material directives)
- All templates use `@if`, `@for`, `@switch`
- All `@for` have `track` expressions
- Build succeeds
- Tests pass
- Application functions correctly
- Bundle size same or smaller

## Next Steps

After control flow migration:

1. **Adopt Signals:**
   - `/angular-upgrade-signals` - Modern reactive state

2. **Optimize Performance:**
   - Enable OnPush change detection
   - Review for unnecessary re-renders

3. **Code Review:**
   - Review all template changes
   - Ensure consistent patterns
   - Update team coding standards

## Resources

- [Angular Control Flow Guide](https://angular.dev/guide/templates/control-flow)
- [Migration Guide](https://angular.dev/reference/migrations/control-flow)

## Output

Provide summary:

```markdown
## Control Flow Migration Summary

### ✅ Migration Complete

**Statistics:**
- *ngIf migrated: [COUNT]
- *ngFor migrated: [COUNT]
- *ngSwitch migrated: [COUNT]
- Files updated: [COUNT]

**Components Updated:**
- Login component
- Dashboard component
- Claims list component
- Claim create component
- Claim detail component
- [Others]

**Benefits Achieved:**
- ⚡ Improved template performance
- 📦 Smaller bundle size
- 🎯 Better type safety
- 🚀 Cleaner, more readable code

**Validation:**
- ✅ Build: Success
- ✅ Tests: All passing
- ✅ Claims workflow: Functional
- ✅ UI: No regressions

**Next:** Consider `/angular-upgrade-signals` for modern state management
```

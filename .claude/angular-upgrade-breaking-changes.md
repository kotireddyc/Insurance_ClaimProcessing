---
skill: angular-upgrade-breaking-changes
description: Identify and fix breaking changes from Angular 17, 18, and 19
tags: [angular, angular19, breaking-changes, migration]
---

# Fix Angular 17/18/19 Breaking Changes

Systematically identify and fix breaking changes introduced in Angular 17, 18, and 19 for the Insurance ClaimProcessing application.

## Objective

After running `/angular-upgrade-dependencies`, fix any breaking changes that weren't automatically handled by Angular's migration scripts.

## Pre-Checks

Verify you've already:
- [ ] Upgraded to Angular 19 (`ng version`)
- [ ] Updated TypeScript to 5.5+
- [ ] Run `npm install` successfully
- [ ] Have Git working directory committed

## Common Breaking Changes

### Angular 17 Breaking Changes

#### 1. Control Flow Syntax Changes (Optional but Recommended)

**Old syntax still works but deprecated:**
```html
<!-- Old -->
<div *ngIf="isLoading">Loading...</div>
<div *ngFor="let claim of claims">{{ claim.id }}</div>
<div [ngSwitch]="status">
  <div *ngSwitchCase="'approved'">Approved</div>
</div>
```

**New syntax (recommended):**
```html
<!-- New -->
@if (isLoading) {
  <div>Loading...</div>
}

@for (claim of claims; track claim.id) {
  <div>{{ claim.id }}</div>
}

@switch (status) {
  @case ('approved') {
    <div>Approved</div>
  }
  @default {
    <div>Unknown</div>
  }
}
```

**Note:** The old syntax still works in Angular 19, but using new syntax is recommended. Use `/angular-upgrade-control-flow` skill for systematic migration.

#### 2. Router Changes

**Old CanActivate interface (if using class-based guards):**
```typescript
// Old
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    // ...
  }
}
```

**New functional guards (recommended):**
```typescript
// New
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  return authService.isAuthenticated();
};
```

**In routing:**
```typescript
// Old
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [AuthGuard]  // class
}

// New
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [authGuard]  // function
}
```

### Angular 18 Breaking Changes

#### 1. HttpClient Changes

**Old HttpClientModule (deprecated):**
```typescript
// Old - app.config.ts or main.ts
import { HttpClientModule } from '@angular/common/http';

export const appConfig = {
  providers: [
    importProvidersFrom(HttpClientModule)
  ]
};
```

**New provideHttpClient:**
```typescript
// New - app.config.ts or main.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';

export const appConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor])  // functional interceptors
    )
  ]
};
```

#### 2. HTTP Interceptors

**Old class-based interceptors:**
```typescript
// Old
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = localStorage.getItem('token');
    const cloned = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
    return next.handle(cloned);
  }
}
```

**New functional interceptors:**
```typescript
// New
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  const cloned = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
  return next(cloned);
};
```

### Angular 19 Breaking Changes

#### 1. Signals Become Standard

While not breaking (old code works), Signals are now the recommended approach:

**Old reactive patterns:**
```typescript
// Old
export class DashboardComponent {
  private claimsSubject = new BehaviorSubject<Claim[]>([]);
  claims$ = this.claimsSubject.asObservable();

  loadClaims() {
    this.claimsService.getClaims().subscribe(claims => {
      this.claimsSubject.next(claims);
    });
  }
}
```

**New Signals approach:**
```typescript
// New
export class DashboardComponent {
  claims = signal<Claim[]>([]);

  loadClaims() {
    this.claimsService.getClaims().subscribe(claims => {
      this.claims.set(claims);
    });
  }
}

// In template
<div>Total: {{ claims().length }}</div>
```

#### 2. Zone.js Changes

**Update to zone.js 0.14.x:**

In `package.json`:
```json
{
  "dependencies": {
    "zone.js": "~0.14.0"  // Updated from 0.13.0
  }
}
```

In `angular.json`, zoneless mode is now supported:
```json
{
  "architect": {
    "build": {
      "options": {
        "zoneless": false  // Set to true for zoneless (requires Signals + OnPush)
      }
    }
  }
}
```

## Execution Steps

### Step 1: Check for Build Errors

```bash
cd frontend

# Build the application
npm run build

# Check for errors
# Note any TypeScript errors or build failures
```

**Common build errors:**
- Type errors due to stricter TypeScript
- Missing imports
- Deprecated API usage
- Incompatible third-party libraries

### Step 2: Scan for Deprecated APIs

```bash
# Search for deprecated imports
grep -r "HttpClientModule" src/app
grep -r "implements CanActivate" src/app
grep -r "implements HttpInterceptor" src/app
grep -r "@angular/http" src/app
grep -r "RouterModule.forRoot" src/app
```

### Step 3: Fix HTTP Client Setup

**Find current setup:**
```bash
# Check app.config.ts or main.ts
find src -name "app.config.ts" -o -name "main.ts"
```

**Update to new HTTP client provider:**

**Before (if using standalone):**
```typescript
// app.config.ts
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    importProvidersFrom(HttpClientModule),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ]
};
```

**After:**
```typescript
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor])
    )
  ]
};
```

### Step 4: Migrate HTTP Interceptors to Functional

**Find interceptors:**
```bash
find src/app -name "*interceptor.ts"
```

**For Insurance ClaimProcessing, likely:**
- `src/app/core/interceptors/auth.interceptor.ts`

**Convert to functional:**

**Before:**
```typescript
// auth.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = localStorage.getItem('token');

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}
```

**After:**
```typescript
// auth.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
```

**Key changes:**
- Remove `@Injectable()` and `implements HttpInterceptor`
- Change to `const authInterceptor: HttpInterceptorFn`
- Use `inject()` for dependencies
- `next.handle(request)` becomes `next(req)`

### Step 5: Migrate Route Guards to Functional

**Find guards:**
```bash
find src/app -name "*guard.ts"
```

**For Insurance ClaimProcessing, likely:**
- `src/app/core/guards/auth.guard.ts`

**Convert to functional:**

**Before:**
```typescript
// auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    }

    this.router.navigate(['/login']);
    return false;
  }
}
```

**After:**
```typescript
// auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
```

**Update routing configuration:**

**Before:**
```typescript
// app.routes.ts
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard]  // Class
  }
];
```

**After:**
```typescript
// app.routes.ts
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard]  // Function
  }
];
```

### Step 6: Fix TypeScript Strict Mode Issues

**Common issues in Angular 19:**

**Issue 1: Uninitialized properties**
```typescript
// Error: Property 'claimForm' has no initializer
export class ClaimCreateComponent {
  claimForm: FormGroup;

  ngOnInit() {
    this.claimForm = this.fb.group({...});
  }
}

// Fix: Use definite assignment assertion
export class ClaimCreateComponent {
  claimForm!: FormGroup;  // Note the !

  ngOnInit() {
    this.claimForm = this.fb.group({...});
  }
}
```

**Issue 2: ViewChild queries**
```typescript
// May need explicit undefined
@ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
```

**Issue 3: Strict null checks**
```typescript
// Before
const claim = this.claims.find(c => c.id === id);
this.selectedClaim = claim;  // Error: Type 'Claim | undefined' is not assignable to type 'Claim'

// Fix 1: Optional
selectedClaim: Claim | undefined;

// Fix 2: Non-null assertion (if you're sure)
this.selectedClaim = claim!;

// Fix 3: Null check
if (claim) {
  this.selectedClaim = claim;
}
```

### Step 7: Update Testing Code

**TestBed for standalone components:**

**Before:**
```typescript
// Old
TestBed.configureTestingModule({
  declarations: [DashboardComponent],
  imports: [HttpClientTestingModule],
  providers: [ClaimsService]
});
```

**After:**
```typescript
// New - for standalone components
TestBed.configureTestingModule({
  imports: [DashboardComponent, HttpClientTestingModule],  // Component in imports
  providers: [ClaimsService]
});
```

**Mock functional guards in tests:**

**Before:**
```typescript
// Testing with class guard
providers: [
  AuthGuard,
  { provide: AuthService, useValue: mockAuthService }
]
```

**After:**
```typescript
// Testing with functional guard
// Just provide the dependencies
providers: [
  { provide: AuthService, useValue: mockAuthService }
]

// Guard function can be tested directly
it('should allow authenticated users', () => {
  const result = TestBed.runInInjectionContext(() =>
    authGuard({} as any, {} as any)
  );
  expect(result).toBe(true);
});
```

### Step 8: Handle Chart.js / ng2-charts Issues

**Check ng2-charts compatibility:**
```bash
npm info ng2-charts
```

**If ng2-charts is incompatible:**

**Option A: Update to compatible version (if exists)**
```bash
npm install ng2-charts@latest
```

**Option B: Migrate to ngx-charts**

1. Install ngx-charts:
```bash
npm uninstall ng2-charts chart.js
npm install @swimlane/ngx-charts
```

2. Update dashboard component:

**Before (ng2-charts):**
```typescript
import { Chart } from 'chart.js';

export class DashboardComponent {
  chartData = {
    labels: ['Approved', 'Pending', 'Rejected'],
    datasets: [{
      data: [10, 5, 3],
      backgroundColor: ['#4CAF50', '#FFC107', '#F44336']
    }]
  };
}
```

**After (ngx-charts):**
```typescript
export class DashboardComponent {
  chartData = [
    { name: 'Approved', value: 10 },
    { name: 'Pending', value: 5 },
    { name: 'Rejected', value: 3 }
  ];

  colorScheme = {
    domain: ['#4CAF50', '#FFC107', '#F44336']
  };
}
```

**Template change:**
```html
<!-- Before (ng2-charts) -->
<canvas baseChart [data]="chartData" [type]="'doughnut'"></canvas>

<!-- After (ngx-charts) -->
<ngx-charts-pie-chart
  [results]="chartData"
  [scheme]="colorScheme">
</ngx-charts-pie-chart>
```

**Option C: Use Chart.js directly (no wrapper)**

See `/angular-upgrade-signals` skill for modern Chart.js integration.

### Step 9: Fix Angular Material Breaking Changes

**Check Material theme:**

**Before (Angular 16):**
```scss
// styles.scss
@import '@angular/material/prebuilt-themes/indigo-pink.css';
```

**After (Angular 19):**
```scss
// styles.scss
@use '@angular/material' as mat;

@include mat.core();

$my-primary: mat.define-palette(mat.$indigo-palette);
$my-accent: mat.define-palette(mat.$pink-palette);

$my-theme: mat.define-light-theme((
  color: (
    primary: $my-primary,
    accent: $my-accent,
  )
));

@include mat.all-component-themes($my-theme);
```

**Or use prebuilt theme:**
```scss
@import '@angular/material/prebuilt-themes/indigo-pink.css';
```

**Common Material component changes:**

1. **MatLegacy components removed:**
```typescript
// Before
import { MatLegacyTableModule } from '@angular/material/legacy-table';

// After
import { MatTableModule } from '@angular/material/table';
```

2. **Form field appearance:**
```html
<!-- Default changed from 'legacy' to 'fill' -->
<mat-form-field appearance="fill">  <!-- Explicitly set if needed -->
```

### Step 10: Build and Test

```bash
# Clear cache
rm -rf .angular node_modules/.cache

# Build
npm run build

# Fix any remaining errors
# Then test
npm test -- --watch=false

# Start dev server
npm start
```

**Manual testing checklist:**
- [ ] Application loads
- [ ] No console errors
- [ ] Login works
- [ ] Dashboard displays
- [ ] Charts render (if migrated)
- [ ] Claims CRUD works
- [ ] Forms validate
- [ ] Navigation works
- [ ] Material components look correct

### Step 11: Commit Changes

```bash
git add .
git commit -m "fix: resolve Angular 17/18/19 breaking changes

- Migrate HTTP interceptors to functional
- Convert route guards to functional
- Update HttpClient to provideHttpClient
- Fix TypeScript strict mode errors
- Update test configurations
- [Add any other specific changes]

All tests passing. Claims workflow verified.
"
```

## Validation Checklist

- [ ] `npm run build` succeeds with no errors
- [ ] `npm test` all tests pass
- [ ] No console errors when running `npm start`
- [ ] Login/logout functionality works
- [ ] Dashboard loads and displays data
- [ ] Charts render correctly
- [ ] Claims workflow functional (create, view, edit)
- [ ] Forms validate properly
- [ ] Angular Material theme looks correct
- [ ] Authentication flow secure
- [ ] HTTP interceptors working
- [ ] Route guards protecting routes

## Common Issues

**Issue: "Cannot find module '@angular/common/http'"**
```bash
npm install
```

**Issue: "Type 'X' is not assignable to type 'Y'"**
- Check TypeScript strict mode settings
- Add proper type annotations
- Use type assertions if necessary

**Issue: "Interceptor not called"**
- Verify `provideHttpClient(withInterceptors([...]))` in config
- Check interceptor is exported correctly
- Ensure it's a `HttpInterceptorFn` type

**Issue: "Guard not protecting route"**
- Verify guard is functional (`CanActivateFn`)
- Check guard logic returns boolean or UrlTree
- Ensure guard is in route configuration

## Success Criteria

✅ All breaking changes resolved:
- HTTP client using new provider
- Interceptors are functional
- Guards are functional
- Tests updated and passing
- Build succeeds
- Application runs without errors
- Claims workflow fully functional

## Next Steps

After fixing breaking changes:

1. **Modernize codebase:**
   - `/angular-upgrade-control-flow` - New template syntax
   - `/angular-upgrade-signals` - Reactive state with Signals
   - `/angular-upgrade-inject` - Modern dependency injection

2. **Performance optimization:**
   - Enable OnPush change detection
   - Consider zoneless mode
   - Optimize bundle size

3. **Testing:**
   - `/angular-upgrade-testing` - Comprehensive validation

## Output

Provide summary:

```markdown
## Breaking Changes Resolution Summary

### ✅ Changes Fixed

**HTTP Client:**
- [x] Migrated to `provideHttpClient()`
- [x] Interceptors converted to functional
- [x] HTTP calls working correctly

**Router:**
- [x] Guards converted to functional
- [x] Routes protected correctly
- [x] Navigation working

**TypeScript:**
- [x] Strict mode errors resolved
- [x] All types correct
- [x] Build succeeds

**Testing:**
- [x] Test configurations updated
- [x] All tests passing
- [x] Standalone components tested correctly

**Third-Party:**
- [x] ng2-charts updated/migrated
- [x] Charts rendering correctly
- [x] Material components working

### Issues Encountered

[List any issues and their resolutions]

### Verification

- ✅ Build: Success
- ✅ Tests: X/Y passing
- ✅ Claims workflow: Functional
- ✅ Authentication: Working
- ✅ Charts: Rendering

**Status:** Ready for modernization phase
**Next Skill:** `/angular-upgrade-control-flow` or `/angular-upgrade-signals`
```

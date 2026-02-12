---
skill: angular-upgrade-signals
description: Migrate to Angular Signals for reactive state management
tags: [angular, angular19, signals, state-management, reactivity]
---

# Migrate to Angular Signals

Adopt Angular Signals for reactive state management in the Insurance ClaimProcessing application, replacing RxJS BehaviorSubjects and improving performance.

## Why Signals?

**Benefits:**
- ⚡ **Better Performance** - Fine-grained reactivity, less change detection
- 🎯 **Simpler Mental Model** - No subscriptions to manage
- 🔒 **Type Safety** - Better TypeScript inference
- 🚀 **Zoneless Ready** - Works without zone.js
- 📦 **Smaller Bundles** - Less RxJS code needed
- ✨ **Cleaner Code** - More readable, less boilerplate

**When to use Signals:**
- Component local state
- Shared state across components
- Computed/derived values
- Form state management

**When to keep RxJS:**
- HTTP requests (Observables are still used)
- Complex async operations
- Event streams
- WebSocket communications

## Signals API Overview

```typescript
import { signal, computed, effect } from '@angular/core';

// 1. signal() - writable signal
const count = signal(0);
count();        // Read: 0
count.set(5);   // Write: set to 5
count.update(n => n + 1);  // Update: increment

// 2. computed() - derived signal (readonly)
const doubleCount = computed(() => count() * 2);
doubleCount();  // Read: 10 (auto-updates when count changes)

// 3. effect() - side effects when signals change
effect(() => {
  console.log('Count is:', count());  // Runs when count changes
});
```

## Migration Strategy

### Pattern 1: BehaviorSubject → signal

**Before (RxJS):**
```typescript
import { BehaviorSubject } from 'rxjs';

export class DashboardComponent {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  isLoading$ = this.loadingSubject.asObservable();

  setLoading(value: boolean) {
    this.loadingSubject.next(value);
  }

  ngOnDestroy() {
    this.loadingSubject.complete();
  }
}

// Template
<div *ngIf="isLoading$ | async">Loading...</div>
```

**After (Signals):**
```typescript
import { signal } from '@angular/core';

export class DashboardComponent {
  isLoading = signal(false);

  setLoading(value: boolean) {
    this.isLoading.set(value);
  }

  // No ngOnDestroy needed!
}

// Template (with new control flow)
@if (isLoading()) {
  <div>Loading...</div>
}
```

### Pattern 2: Computed/Derived State

**Before:**
```typescript
export class ClaimsListComponent {
  private claimsSubject = new BehaviorSubject<Claim[]>([]);
  claims$ = this.claimsSubject.asObservable();

  approvedClaims$ = this.claims$.pipe(
    map(claims => claims.filter(c => c.status === 'approved'))
  );

  totalAmount$ = this.claims$.pipe(
    map(claims => claims.reduce((sum, c) => sum + c.amount, 0))
  );
}

// Template
<div>Approved: {{ approvedClaims$ | async | json }}</div>
<div>Total: {{ totalAmount$ | async }}</div>
```

**After:**
```typescript
export class ClaimsListComponent {
  claims = signal<Claim[]>([]);

  approvedClaims = computed(() =>
    this.claims().filter(c => c.status === 'approved')
  );

  totalAmount = computed(() =>
    this.claims().reduce((sum, c) => sum + c.amount, 0)
  );
}

// Template
<div>Approved: {{ approvedClaims() | json }}</div>
<div>Total: {{ totalAmount() }}</div>
```

### Pattern 3: Services with State

**Before:**
```typescript
@Injectable({ providedIn: 'root' })
export class ClaimsService {
  private claimsSubject = new BehaviorSubject<Claim[]>([]);
  claims$ = this.claimsSubject.asObservable();

  private selectedClaimSubject = new BehaviorSubject<Claim | null>(null);
  selectedClaim$ = this.selectedClaimSubject.asObservable();

  loadClaims() {
    this.http.get<Claim[]>('/api/claims').subscribe(claims => {
      this.claimsSubject.next(claims);
    });
  }

  selectClaim(claim: Claim) {
    this.selectedClaimSubject.next(claim);
  }
}
```

**After:**
```typescript
@Injectable({ providedIn: 'root' })
export class ClaimsService {
  // Signals for state
  claims = signal<Claim[]>([]);
  selectedClaim = signal<Claim | null>(null);

  // Computed values
  pendingClaims = computed(() =>
    this.claims().filter(c => c.status === 'pending')
  );

  constructor(private http: HttpClient) {}

  loadClaims() {
    this.http.get<Claim[]>('/api/claims').subscribe(claims => {
      this.claims.set(claims);  // Update signal
    });
  }

  selectClaim(claim: Claim) {
    this.selectedClaim.set(claim);
  }
}
```

### Pattern 4: Forms with Signals

**Before:**
```typescript
export class ClaimCreateComponent {
  claimForm: FormGroup;
  submitted = false;

  constructor(private fb: FormBuilder) {
    this.claimForm = this.fb.group({
      type: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(1)]]
    });
  }

  get isValid() {
    return this.claimForm.valid;
  }
}
```

**After:**
```typescript
export class ClaimCreateComponent {
  claimForm: FormGroup;
  submitted = signal(false);

  // Convert form validity to signal
  isValid = toSignal(
    this.claimForm.statusChanges.pipe(
      map(() => this.claimForm.valid),
      startWith(this.claimForm.valid)
    )
  );

  constructor(private fb: FormBuilder) {
    this.claimForm = this.fb.group({
      type: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(1)]]
    });
  }

  onSubmit() {
    this.submitted.set(true);
  }
}

// Template
@if (submitted()) {
  <p>Submitting...</p>
}
@if (!isValid()) {
  <p class="error">Form is invalid</p>
}
```

### Pattern 5: Effects for Side Effects

**After (Signals with effects):**
```typescript
import { effect } from '@angular/core';

export class DashboardComponent {
  selectedClaimId = signal<number | null>(null);

  constructor(private claimsService: ClaimsService) {
    // Effect runs whenever selectedClaimId changes
    effect(() => {
      const id = this.selectedClaimId();
      if (id) {
        console.log('Selected claim changed:', id);
        this.loadClaimDetails(id);
      }
    });
  }

  loadClaimDetails(id: number) {
    // Load claim details
  }
}
```

## Migration Plan for Insurance ClaimProcessing

### Step 1: Identify Candidates

```bash
cd frontend

# Find BehaviorSubject usage
grep -r "BehaviorSubject" src/app --include="*.ts"

# Find Subject usage
grep -r "Subject" src/app --include="*.ts" | grep -v "BehaviorSubject"

# Find Observable state
grep -r "\$ = " src/app --include="*.ts"
```

### Step 2: Migrate Services First

#### Service: ClaimsService

**Find the service:**
```bash
find src/app -name "*claims.service.ts"
```

**Read current implementation:**
```bash
cat src/app/shared/services/claims.service.ts
```

**Migrate to Signals:**

**Before:**
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { Claim } from '../models/claim.model';

@Injectable({
  providedIn: 'root'
})
export class ClaimsService {
  private claimsSubject = new BehaviorSubject<Claim[]>([]);
  claims$ = this.claimsSubject.asObservable();

  constructor(private http: HttpClient) {}

  getClaims(): Observable<Claim[]> {
    return this.http.get<Claim[]>('/api/claims');
  }

  loadClaims() {
    this.http.get<Claim[]>('/api/claims').subscribe(claims => {
      this.claimsSubject.next(claims);
    });
  }

  addClaim(claim: Claim) {
    this.http.post<Claim>('/api/claims', claim).subscribe(newClaim => {
      const currentClaims = this.claimsSubject.value;
      this.claimsSubject.next([...currentClaims, newClaim]);
    });
  }
}
```

**After:**
```typescript
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Claim } from '../models/claim.model';

@Injectable({
  providedIn: 'root'
})
export class ClaimsService {
  // Signal for claims state
  claims = signal<Claim[]>([]);

  // Computed signals for derived state
  approvedClaims = computed(() =>
    this.claims().filter(c => c.status === 'approved')
  );

  pendingClaims = computed(() =>
    this.claims().filter(c => c.status === 'pending')
  );

  totalAmount = computed(() =>
    this.claims().reduce((sum, c) => sum + c.amount, 0)
  );

  constructor(private http: HttpClient) {}

  // HTTP calls still return Observables (this is correct!)
  getClaims(): Observable<Claim[]> {
    return this.http.get<Claim[]>('/api/claims');
  }

  loadClaims() {
    this.http.get<Claim[]>('/api/claims').subscribe(claims => {
      this.claims.set(claims);  // Update signal
    });
  }

  addClaim(claim: Claim) {
    this.http.post<Claim>('/api/claims', claim).subscribe(newClaim => {
      this.claims.update(current => [...current, newClaim]);  // Update signal
    });
  }

  updateClaimStatus(id: number, status: string) {
    this.http.put(`/api/claims/${id}/status`, { status }).subscribe(() => {
      this.claims.update(current =>
        current.map(c => c.id === id ? { ...c, status } : c)
      );
    });
  }
}
```

#### Service: AuthService

**Before:**
```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  login(credentials: LoginCredentials): Observable<any> {
    return this.http.post('/api/auth/login', credentials).pipe(
      tap(response => {
        this.currentUserSubject.next(response.user);
        this.isAuthenticatedSubject.next(true);
      })
    );
  }

  logout() {
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }
}
```

**After:**
```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => this.currentUser() !== null);

  constructor(private http: HttpClient) {}

  login(credentials: LoginCredentials): Observable<any> {
    return this.http.post('/api/auth/login', credentials).pipe(
      tap(response => {
        this.currentUser.set(response.user);
      })
    );
  }

  logout() {
    this.currentUser.set(null);
  }
}
```

### Step 3: Migrate Components

#### Component: Dashboard

**Before:**
```typescript
export class DashboardComponent implements OnInit, OnDestroy {
  claims$!: Observable<Claim[]>;
  metrics$!: Observable<Metrics>;
  isLoading = false;

  private destroy$ = new Subject<void>();

  constructor(
    private claimsService: ClaimsService,
    private dashboardService: DashboardService
  ) {}

  ngOnInit() {
    this.loadData();

    this.claims$ = this.claimsService.claims$;

    this.claims$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(claims => {
      console.log('Claims updated:', claims.length);
    });
  }

  loadData() {
    this.isLoading = true;
    this.claimsService.loadClaims();
    this.dashboardService.loadMetrics().subscribe(() => {
      this.isLoading = false;
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

**After:**
```typescript
export class DashboardComponent implements OnInit {
  // Inject service with Signals
  claimsService = inject(ClaimsService);
  dashboardService = inject(DashboardService);

  // Local signals
  isLoading = signal(false);
  metrics = signal<Metrics | null>(null);

  // Computed from service
  claims = this.claimsService.claims;  // Direct access to signal
  totalClaims = computed(() => this.claims().length);

  constructor() {
    // Effect to log when claims change
    effect(() => {
      console.log('Claims updated:', this.claims().length);
    });
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    this.claimsService.loadClaims();
    this.dashboardService.loadMetrics().subscribe(metrics => {
      this.metrics.set(metrics);
      this.isLoading.set(false);
    });
  }

  // No ngOnDestroy needed!
}
```

**Template:**
```html
<!-- Before -->
<div *ngIf="isLoading">Loading...</div>
<div *ngIf="claims$ | async as claims">
  <p>Total: {{ claims.length }}</p>
</div>

<!-- After -->
@if (isLoading()) {
  <div>Loading...</div>
}
<div>
  <p>Total: {{ totalClaims() }}</p>
</div>
```

#### Component: Claims List

**Before:**
```typescript
export class ClaimsListComponent implements OnInit {
  claims: Claim[] = [];
  filteredClaims: Claim[] = [];
  selectedStatus = '';

  ngOnInit() {
    this.claimsService.claims$.subscribe(claims => {
      this.claims = claims;
      this.filterClaims();
    });
  }

  filterClaims() {
    if (this.selectedStatus) {
      this.filteredClaims = this.claims.filter(c => c.status === this.selectedStatus);
    } else {
      this.filteredClaims = this.claims;
    }
  }

  onStatusChange(status: string) {
    this.selectedStatus = status;
    this.filterClaims();
  }
}
```

**After:**
```typescript
export class ClaimsListComponent {
  claimsService = inject(ClaimsService);

  claims = this.claimsService.claims;  // Signal from service
  selectedStatus = signal('');

  // Computed filtered claims
  filteredClaims = computed(() => {
    const status = this.selectedStatus();
    const claims = this.claims();

    return status
      ? claims.filter(c => c.status === status)
      : claims;
  });

  onStatusChange(status: string) {
    this.selectedStatus.set(status);  // Automatically triggers recompute
  }
}
```

### Step 4: Interop with RxJS (toSignal and toObservable)

**toSignal - Convert Observable to Signal:**

```typescript
import { toSignal } from '@angular/core/rxjs-interop';

export class MyComponent {
  // Convert HTTP Observable to Signal
  claims = toSignal(
    this.http.get<Claim[]>('/api/claims'),
    { initialValue: [] }
  );

  // In template
  // {{ claims() }}
}
```

**toObservable - Convert Signal to Observable (rare):**

```typescript
import { toObservable } from '@angular/core/rxjs-interop';

export class MyComponent {
  searchTerm = signal('');

  constructor() {
    // Need Observable for RxJS operators
    toObservable(this.searchTerm).pipe(
      debounceTime(300),
      switchMap(term => this.searchService.search(term))
    ).subscribe(results => {
      this.searchResults.set(results);
    });
  }
}
```

### Step 5: Update Chart.js Integration with Signals

**Dashboard Chart Component:**

**Before:**
```typescript
export class DashboardComponent implements OnInit, OnDestroy {
  chart: any;

  ngOnInit() {
    this.claimsService.claims$.subscribe(claims => {
      this.updateChart(claims);
    });
  }

  updateChart(claims: Claim[]) {
    const statusCounts = this.calculateStatusCounts(claims);
    if (this.chart) {
      this.chart.data.datasets[0].data = statusCounts;
      this.chart.update();
    } else {
      this.createChart(statusCounts);
    }
  }
}
```

**After:**
```typescript
export class DashboardComponent implements AfterViewInit {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  claimsService = inject(ClaimsService);
  claims = this.claimsService.claims;

  // Computed chart data
  chartData = computed(() => {
    const claims = this.claims();
    return {
      approved: claims.filter(c => c.status === 'approved').length,
      pending: claims.filter(c => c.status === 'pending').length,
      rejected: claims.filter(c => c.status === 'rejected').length
    };
  });

  private chart: any;

  constructor() {
    // Effect to update chart when data changes
    effect(() => {
      const data = this.chartData();
      if (this.chart) {
        this.chart.data.datasets[0].data = [data.approved, data.pending, data.rejected];
        this.chart.update();
      }
    });
  }

  ngAfterViewInit() {
    this.createChart();
  }

  createChart() {
    const data = this.chartData();
    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Approved', 'Pending', 'Rejected'],
        datasets: [{
          data: [data.approved, data.pending, data.rejected],
          backgroundColor: ['#4CAF50', '#FFC107', '#F44336']
        }]
      }
    });
  }
}
```

### Step 6: Build and Test

```bash
# Build
npm run build

# Test
npm test -- --watch=false

# Start
npm start
```

**Manual Testing:**
- [ ] Dashboard loads and updates
- [ ] Charts update when data changes
- [ ] Claims list filters correctly
- [ ] Claim creation works
- [ ] Auth state updates correctly
- [ ] No console errors

### Step 7: Performance Validation

**Enable OnPush Change Detection:**

```typescript
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush  // Add this
})
export class DashboardComponent {
  // Signals work great with OnPush!
}
```

**Benchmark:**
```bash
# Before migration
npm run build -- --configuration production
# Note bundle size and build time

# After migration
npm run build -- --configuration production
# Compare
```

### Step 8: Commit Changes

```bash
git add .
git commit -m "refactor: migrate to Angular Signals for state management

- Migrate ClaimsService to use Signals
- Migrate AuthService to use Signals
- Update Dashboard component with Signals and computed values
- Update Claims list with reactive filtering using computed()
- Integrate Chart.js updates with effects
- Remove BehaviorSubject and Observable state management
- Enable OnPush change detection for better performance

Benefits:
- Simpler code (no subscribe/unsubscribe)
- Better performance (fine-grained reactivity)
- Type-safe reactive state
- Cleaner templates (no async pipe needed)
- Zoneless-ready architecture

All tests passing. Claims workflow verified.
"
```

## Migration Checklist

### Services
- [ ] ClaimsService migrated
- [ ] AuthService migrated
- [ ] DashboardService migrated
- [ ] Any other services with state

### Components
- [ ] Dashboard component
- [ ] Claims list component
- [ ] Claim create component
- [ ] Claim detail component
- [ ] Login component

### State Patterns
- [ ] BehaviorSubject → signal()
- [ ] Computed values → computed()
- [ ] Side effects → effect()
- [ ] Observable state eliminated (where appropriate)

### Performance
- [ ] OnPush change detection enabled
- [ ] Bundle size maintained or reduced
- [ ] Runtime performance improved

### Testing
- [ ] Unit tests updated
- [ ] Integration tests passing
- [ ] Manual testing complete

## Common Issues

**Issue: "Cannot read signal"**
```typescript
// Wrong
<div>{{ claims }}</div>

// Correct - call the signal
<div>{{ claims() }}</div>
```

**Issue: "Effect triggered too many times"**
```typescript
// Infinite loop
effect(() => {
  this.mySignal.set(Math.random());  // Don't modify signals in effects!
});

// Correct - read-only in effects
effect(() => {
  console.log(this.mySignal());  // Just read
});
```

**Issue: "HTTP calls still need Observables"**
```typescript
// Correct - HTTP returns Observables
this.http.get<Claim[]>('/api/claims').subscribe(claims => {
  this.claims.set(claims);  // Update signal with result
});
```

## Success Criteria

✅ Signals migration complete when:
- Services use signals for state
- Components use signals and computed
- No BehaviorSubject/Subject for component state
- Templates use `signal()` syntax
- Effects replace manual subscriptions
- OnPush change detection enabled
- Tests pass
- Performance improved

## Output

```markdown
## Signals Migration Summary

### ✅ Migration Complete

**Statistics:**
- Services migrated: [COUNT]
- Components migrated: [COUNT]
- BehaviorSubjects replaced: [COUNT]
- Computed values created: [COUNT]
- Effects added: [COUNT]

**Services Updated:**
- ClaimsService
- AuthService
- [Others]

**Components Updated:**
- Dashboard
- Claims list
- Claim create
- Claim detail
- [Others]

**Benefits Achieved:**
- 🚀 Simpler code (no subscribe/unsubscribe)
- ⚡ Better performance (fine-grained reactivity)
- 🎯 Type-safe state management
- 📦 Smaller bundle
- ✨ Cleaner templates

**Performance:**
- Bundle size: [before] → [after]
- OnPush change detection: Enabled
- Zoneless ready: Yes

**Next:** All modernization complete! Run final testing.
```

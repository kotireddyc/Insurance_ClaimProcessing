import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'claims',
    loadComponent: () => import('./features/claims/claims-list/claims-list.component').then(m => m.ClaimsListComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'claims/create',
    loadComponent: () => import('./features/claims/create-claim/create-claim.component').then(m => m.CreateClaimComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'claims/:id',
    loadComponent: () => import('./features/claims/claim-detail/claim-detail.component').then(m => m.ClaimDetailComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'test',
    loadComponent: () => import('./test.component').then(m => m.TestComponent)
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];

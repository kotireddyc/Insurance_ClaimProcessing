import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { Router } from '@angular/router';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule
  ],
  template: `
    <div class="app-container">
      <mat-toolbar color="primary">
        <button mat-icon-button (click)="drawer.toggle()">
          <mat-icon>menu</mat-icon>
        </button>
        <span>Claim Management System</span>
        <span class="spacer"></span>
        <button mat-button (click)="logout()">
          <mat-icon>logout</mat-icon>
          Logout
        </button>
      </mat-toolbar>

      <mat-sidenav-container class="sidenav-container">
        <mat-sidenav #drawer mode="side" opened class="sidenav">
          <mat-nav-list>
            <a mat-list-item routerLink="/dashboard" routerLinkActive="active" (click)="onNavClick('dashboard')">
              <mat-icon matListItemIcon>dashboard</mat-icon>
              <span matListItemTitle>Dashboard</span>
            </a>
            <a mat-list-item routerLink="/claims" routerLinkActive="active" (click)="onNavClick('claims')">
              <mat-icon matListItemIcon>assignment</mat-icon>
              <span matListItemTitle>Claims</span>
            </a>
            <a mat-list-item routerLink="/claims/create" routerLinkActive="active" (click)="onNavClick('create-claim')">
              <mat-icon matListItemIcon>add</mat-icon>
              <span matListItemTitle>Create Claim</span>
            </a>
          </mat-nav-list>
        </mat-sidenav>

        <mat-sidenav-content class="main-content">
          <router-outlet></router-outlet>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .app-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .sidenav-container {
      flex: 1;
    }

    .sidenav {
      width: 250px;
      background-color: #fafafa;
    }

    .main-content {
      padding: 20px;
      background-color: #f5f5f5;
    }

    .active {
      background-color: rgba(25, 118, 210, 0.1);
      color: #1976d2;
    }

    mat-nav-list a {
      margin-bottom: 8px;
      border-radius: 8px;
    }
  `]
})
export class AppComponent {
  @ViewChild('drawer') drawer!: MatSidenav;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  onNavClick(section: string) {
    console.log('Navigation clicked:', section);
    
    // Force navigation programmatically as backup
    if (section === 'create-claim') {
      console.log('Forcing navigation to /claims/create');
      this.router.navigate(['/claims/create']);
    } else if (section === 'claims') {
      console.log('Forcing navigation to /claims');
      this.router.navigate(['/claims']);
    } else if (section === 'dashboard') {
      console.log('Forcing navigation to /dashboard');
      this.router.navigate(['/dashboard']);
    }
  }


  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

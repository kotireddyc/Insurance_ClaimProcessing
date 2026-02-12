import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { ClaimsService } from '../../../shared/services/claims.service';
import { Claim, ClaimStatus } from '../../../shared/models/claim.model';

@Component({
  selector: 'app-claims-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="enterprise-container">
      <div class="page-header">
        <h1>Claims Management</h1>
        <button mat-raised-button color="primary" (click)="createClaim()">
          <mat-icon>add</mat-icon>
          Create New Claim
        </button>
      </div>

      <mat-card>
        <mat-card-header>
          <mat-card-title>All Claims</mat-card-title>
          <mat-card-subtitle>Manage and track claim status</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner></mat-spinner>
          </div>

          <div *ngIf="!loading">
            <table mat-table [dataSource]="claims" class="claims-table">
              <!-- ID Column -->
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>Claim Number</th>
                <td mat-cell *matCellDef="let claim">{{ getClaimNumber(claim.id) }}</td>
              </ng-container>

              <!-- Type Column -->
              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef>Type</th>
                <td mat-cell *matCellDef="let claim">
                  <mat-chip [ngClass]="'type-' + claim.type">
                    {{ claim.type | titlecase }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Policy Number Column -->
              <ng-container matColumnDef="policyNumber">
                <th mat-header-cell *matHeaderCellDef>Policy Number</th>
                <td mat-cell *matCellDef="let claim">{{ claim.policyNumber }}</td>
              </ng-container>

              <!-- Amount Column -->
              <ng-container matColumnDef="amount">
                <th mat-header-cell *matHeaderCellDef>Amount</th>
                <td mat-cell *matCellDef="let claim">
                  \${{ claim.amount | number:'1.2-2' }}
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let claim">
                  <mat-chip [ngClass]="'status-' + claim.status.replace('_', '-')">
                    {{ getStatusLabel(claim.status) }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Created Date Column -->
              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef>Created</th>
                <td mat-cell *matCellDef="let claim">
                  {{ claim.createdAt | date:'short' }}
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let claim">
                  <button mat-icon-button (click)="viewClaim(claim.id)" matTooltip="View Details">
                    <mat-icon>visibility</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
                  (click)="viewClaim(row.id)" class="clickable-row"></tr>
            </table>

            <div *ngIf="claims.length === 0" class="no-data">
              <mat-icon>assignment</mat-icon>
              <h3>No claims found</h3>
              <p>Create your first claim to get started.</p>
              <button mat-raised-button color="primary" (click)="createClaim()">
                Create Claim
              </button>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .claims-table {
      width: 100%;
    }

    .clickable-row {
      cursor: pointer;
    }

    .clickable-row:hover {
      background-color: #f5f5f5;
    }

    .type-health { background-color: #e3f2fd; color: #1976d2; }
    .type-auto { background-color: #f3e5f5; color: #7b1fa2; }
    .type-home { background-color: #e8f5e8; color: #388e3c; }
    .type-life { background-color: #fff3e0; color: #f57c00; }

    .status-pending { background-color: #fff3e0; color: #f57c00; }
    .status-approved { background-color: #e8f5e8; color: #388e3c; }
    .status-rejected { background-color: #ffebee; color: #d32f2f; }
    .status-under-review { background-color: #e3f2fd; color: #1976d2; }

    .no-data {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    .no-data mat-icon {
      font-size: 4em;
      width: 1em;
      height: 1em;
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .no-data h3 {
      margin: 20px 0 10px 0;
    }

    .no-data p {
      margin-bottom: 20px;
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
      }
      
      .claims-table {
        font-size: 0.9em;
      }
    }
  `]
})
export class ClaimsListComponent implements OnInit {
  loading = true;
  claims: Claim[] = [];
  displayedColumns: string[] = ['id', 'type', 'policyNumber', 'amount', 'status', 'createdAt', 'actions'];

  constructor(
    private claimsService: ClaimsService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadClaims();
  }

  private loadClaims() {
    this.claimsService.getClaims().subscribe({
      next: (claims) => {
        this.claims = claims;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading claims:', error);
        this.snackBar.open('Error loading claims', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  getClaimNumber(id: string): string {
    // Convert claim ID to user-friendly format
    if (id.startsWith('claim-')) {
      return id.toUpperCase();
    }
    // For legacy GUIDs, create a shorter claim number
    const shortId = id.substring(0, 8).toUpperCase();
    return `CLAIM-${shortId}`;
  }

  viewClaim(claimId: string) {
    this.router.navigate(['/claims', claimId]);
  }

  createClaim() {
    this.router.navigate(['/claims/create']);
  }

  getStatusLabel(status: ClaimStatus): string {
    switch (status) {
      case ClaimStatus.PENDING:
        return 'Pending';
      case ClaimStatus.UNDER_REVIEW:
        return 'Under Review';
      case ClaimStatus.APPROVED:
        return 'Approved';
      case ClaimStatus.REJECTED:
        return 'Rejected';
      default:
        return status;
    }
  }
}

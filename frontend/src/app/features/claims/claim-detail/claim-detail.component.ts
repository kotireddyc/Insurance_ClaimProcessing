import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { ClaimsService } from '../../../shared/services/claims.service';
import { Claim, ClaimStatus } from '../../../shared/models/claim.model';

@Component({
  selector: 'app-claim-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDividerModule
  ],
  template: `
    <div class="enterprise-container">
      <div class="page-header">
        <h1>Claim Details</h1>
        <button mat-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
          Back to Claims
        </button>
      </div>

      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading && claim" class="claim-detail-content">
        <!-- Claim Overview Card -->
        <mat-card class="overview-card">
          <mat-card-header>
            <div mat-card-avatar class="claim-avatar">
              <mat-icon>{{ getClaimIcon(claim.type) }}</mat-icon>
            </div>
            <mat-card-title>{{ getClaimNumber(claim.id) }}</mat-card-title>
            <mat-card-subtitle>{{ claim.type | titlecase }} Insurance Claim</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <div class="status-section">
              <mat-chip [ngClass]="'status-' + claim.status.replace('_', '-')" class="status-chip">
                <mat-icon matChipAvatar>{{ getStatusIcon(claim.status) }}</mat-icon>
                {{ getStatusLabel(claim.status) }}
              </mat-chip>
            </div>

            <div class="amount-section">
              <div class="amount-label">Claim Amount</div>
              <div class="amount-value">\${{ claim.amount | number:'1.2-2' }}</div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Claim Information Card -->
        <mat-card class="info-card">
          <mat-card-header>
            <mat-card-title>Claim Information</mat-card-title>
          </mat-card-header>

          <mat-card-content>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Policy Number</span>
                <span class="info-value">{{ claim.policyNumber }}</span>
              </div>

              <div class="info-item">
                <span class="info-label">Claim Type</span>
                <span class="info-value">{{ claim.type | titlecase }}</span>
              </div>

              <div class="info-item">
                <span class="info-label">Status</span>
                <span class="info-value">{{ getStatusLabel(claim.status) }}</span>
              </div>

              <div class="info-item">
                <span class="info-label">Created By</span>
                <span class="info-value">{{ claim.createdBy }}</span>
              </div>

              <div class="info-item">
                <span class="info-label">Created Date</span>
                <span class="info-value">{{ claim.createdAt | date:'medium' }}</span>
              </div>

              <div class="info-item">
                <span class="info-label">Last Updated</span>
                <span class="info-value">{{ claim.updatedAt | date:'medium' }}</span>
              </div>
            </div>

            <mat-divider class="description-divider"></mat-divider>

            <div class="description-section">
              <h4>Description</h4>
              <p class="description-text">{{ claim.description }}</p>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Status Timeline Card -->
        <mat-card class="timeline-card">
          <mat-card-header>
            <mat-card-title>Status Timeline</mat-card-title>
            <mat-card-subtitle>Track claim progress</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <div class="timeline">
              <div class="timeline-item" 
                   [ngClass]="{'active': isStatusActive('pending'), 'completed': isStatusCompleted('pending')}">
                <div class="timeline-marker">
                  <mat-icon>schedule</mat-icon>
                </div>
                <div class="timeline-content">
                  <h4>Claim Submitted</h4>
                  <p>{{ claim.createdAt | date:'medium' }}</p>
                </div>
              </div>

              <div class="timeline-item" 
                   [ngClass]="{'active': isStatusActive('under_review'), 'completed': isStatusCompleted('under_review')}">
                <div class="timeline-marker">
                  <mat-icon>search</mat-icon>
                </div>
                <div class="timeline-content">
                  <h4>Under Review</h4>
                  <p>Claim is being processed</p>
                </div>
              </div>

              <div class="timeline-item" 
                   [ngClass]="{'active': isStatusActive('final'), 'completed': isStatusCompleted('final')}">
                <div class="timeline-marker">
                  <mat-icon>{{ getFinalStatusIcon() }}</mat-icon>
                </div>
                <div class="timeline-content">
                  <h4>{{ getFinalStatusLabel() }}</h4>
                  <p *ngIf="isFinalStatus()">{{ claim.updatedAt | date:'medium' }}</p>
                  <p *ngIf="!isFinalStatus()">Pending final decision</p>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div *ngIf="!loading && !claim" class="error-state">
        <mat-icon>error</mat-icon>
        <h3>Claim Not Found</h3>
        <p>The requested claim could not be found.</p>
        <button mat-raised-button color="primary" (click)="goBack()">
          Back to Claims
        </button>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .claim-detail-content {
      display: grid;
      gap: 20px;
    }

    .overview-card {
      background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
      color: white;
    }

    .overview-card .mat-mdc-card-header {
      color: white;
    }

    .claim-avatar {
      background-color: rgba(255, 255, 255, 0.2);
      color: white;
    }

    .status-section {
      margin: 20px 0;
    }

    .status-chip {
      font-size: 1em;
      padding: 8px 16px;
    }

    .amount-section {
      text-align: center;
      margin-top: 20px;
    }

    .amount-label {
      font-size: 0.9em;
      opacity: 0.8;
      margin-bottom: 8px;
    }

    .amount-value {
      font-size: 2.5em;
      font-weight: 500;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 20px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-label {
      font-weight: 500;
      color: #666;
      font-size: 0.9em;
    }

    .info-value {
      font-weight: 400;
      font-size: 1.1em;
    }

    .description-divider {
      margin: 20px 0;
    }

    .description-section h4 {
      margin-bottom: 12px;
      color: #333;
    }

    .description-text {
      line-height: 1.6;
      color: #666;
    }

    .timeline {
      position: relative;
      padding-left: 30px;
    }

    .timeline::before {
      content: '';
      position: absolute;
      left: 20px;
      top: 0;
      bottom: 0;
      width: 2px;
      background-color: #e0e0e0;
    }

    .timeline-item {
      position: relative;
      margin-bottom: 30px;
      padding-left: 40px;
    }

    .timeline-marker {
      position: absolute;
      left: -30px;
      top: 0;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background-color: #e0e0e0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #666;
    }

    .timeline-item.active .timeline-marker {
      background-color: #2196f3;
      color: white;
    }

    .timeline-item.completed .timeline-marker {
      background-color: #4caf50;
      color: white;
    }

    .timeline-content h4 {
      margin: 0 0 8px 0;
      color: #333;
    }

    .timeline-content p {
      margin: 0;
      color: #666;
      font-size: 0.9em;
    }

    .status-pending { background-color: #fff3e0; color: #f57c00; }
    .status-approved { background-color: #e8f5e8; color: #388e3c; }
    .status-rejected { background-color: #ffebee; color: #d32f2f; }
    .status-under-review { background-color: #e3f2fd; color: #1976d2; }

    .error-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .error-state mat-icon {
      font-size: 4em;
      width: 1em;
      height: 1em;
      margin-bottom: 20px;
      color: #f44336;
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
      }

      .info-grid {
        grid-template-columns: 1fr;
      }

      .amount-value {
        font-size: 2em;
      }
    }
  `]
})
export class ClaimDetailComponent implements OnInit {
  loading = true;
  claim: Claim | null = null;
  claimId: string;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private claimsService: ClaimsService,
    private snackBar: MatSnackBar
  ) {
    this.claimId = this.route.snapshot.paramMap.get('id') || '';
  }

  ngOnInit() {
    if (this.claimId) {
      this.loadClaim();
    } else {
      this.loading = false;
    }
  }

  private loadClaim() {
    this.claimsService.getClaim(this.claimId).subscribe({
      next: (claim) => {
        this.claim = claim;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading claim:', error);
        this.snackBar.open('Error loading claim details', 'Close', {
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

  getClaimIcon(type: string): string {
    switch (type) {
      case 'health': return 'local_hospital';
      case 'auto': return 'directions_car';
      case 'home': return 'home';
      case 'life': return 'favorite';
      default: return 'assignment';
    }
  }

  getStatusIcon(status: ClaimStatus): string {
    switch (status) {
      case ClaimStatus.PENDING: return 'schedule';
      case ClaimStatus.UNDER_REVIEW: return 'search';
      case ClaimStatus.APPROVED: return 'check_circle';
      case ClaimStatus.REJECTED: return 'cancel';
      default: return 'help';
    }
  }

  getStatusLabel(status: ClaimStatus): string {
    switch (status) {
      case ClaimStatus.PENDING: return 'Pending';
      case ClaimStatus.UNDER_REVIEW: return 'Under Review';
      case ClaimStatus.APPROVED: return 'Approved';
      case ClaimStatus.REJECTED: return 'Rejected';
      default: return status;
    }
  }

  isStatusActive(stage: string): boolean {
    if (!this.claim) return false;
    
    switch (stage) {
      case 'pending': return this.claim.status === ClaimStatus.PENDING;
      case 'under_review': return this.claim.status === ClaimStatus.UNDER_REVIEW;
      case 'final': return this.claim.status === ClaimStatus.APPROVED || this.claim.status === ClaimStatus.REJECTED;
      default: return false;
    }
  }

  isStatusCompleted(stage: string): boolean {
    if (!this.claim) return false;
    
    switch (stage) {
      case 'pending': 
        return this.claim.status !== ClaimStatus.PENDING;
      case 'under_review': 
        return this.claim.status === ClaimStatus.APPROVED || this.claim.status === ClaimStatus.REJECTED;
      case 'final': 
        return this.claim.status === ClaimStatus.APPROVED || this.claim.status === ClaimStatus.REJECTED;
      default: 
        return false;
    }
  }

  getFinalStatusIcon(): string {
    if (!this.claim) return 'help';
    
    if (this.claim.status === ClaimStatus.APPROVED) return 'check_circle';
    if (this.claim.status === ClaimStatus.REJECTED) return 'cancel';
    return 'help';
  }

  getFinalStatusLabel(): string {
    if (!this.claim) return 'Final Decision';
    
    if (this.claim.status === ClaimStatus.APPROVED) return 'Approved';
    if (this.claim.status === ClaimStatus.REJECTED) return 'Rejected';
    return 'Final Decision';
  }

  isFinalStatus(): boolean {
    if (!this.claim) return false;
    return this.claim.status === ClaimStatus.APPROVED || this.claim.status === ClaimStatus.REJECTED;
  }

  goBack() {
    this.router.navigate(['/claims']);
  }
}

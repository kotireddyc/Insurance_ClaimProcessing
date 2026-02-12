import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { ClaimsService } from '../../../shared/services/claims.service';
import { ClaimType, CreateClaimRequest } from '../../../shared/models/claim.model';

@Component({
  selector: 'app-create-claim',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatStepperModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="enterprise-container">
      <div class="page-header">
        <h1>Create New Claim</h1>
        <button mat-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
          Back to Claims
        </button>
      </div>

      <mat-card class="stepper-card">
        <mat-horizontal-stepper #stepper [linear]="false" [selectedIndex]="currentStep">
          <!-- Step 1: Claim Details -->
          <mat-step label="Claim Details">
            <form [formGroup]="claimDetailsForm">
              <h3>Enter Claim Information</h3>
              
              <mat-form-field class="full-width">
                <mat-label>Claim Type</mat-label>
                <mat-select formControlName="type" required>
                  <mat-option *ngFor="let type of claimTypes" [value]="type.value">
                    <mat-icon>{{ type.icon }}</mat-icon>
                    {{ type.label }}
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="claimDetailsForm.get('type')?.hasError('required')">
                  Claim type is required
                </mat-error>
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Policy Number</mat-label>
                <input matInput formControlName="policyNumber" 
                       placeholder="e.g., POL-2024-001" required>
                <mat-error *ngIf="claimDetailsForm.get('policyNumber')?.hasError('required')">
                  Policy number is required
                </mat-error>
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Claim Amount</mat-label>
                <input matInput type="number" formControlName="amount" 
                       placeholder="0.00" required min="0">
                <span matPrefix>$&nbsp;</span>
                <mat-error *ngIf="claimDetailsForm.get('amount')?.hasError('required')">
                  Amount is required
                </mat-error>
                <mat-error *ngIf="claimDetailsForm.get('amount')?.hasError('min')">
                  Amount must be greater than 0
                </mat-error>
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" 
                          rows="4" placeholder="Describe the claim details..." required>
                </textarea>
                <mat-error *ngIf="claimDetailsForm.get('description')?.hasError('required')">
                  Description is required
                </mat-error>
              </mat-form-field>

              <div class="step-actions">
                <button mat-raised-button color="primary" 
                        [disabled]="claimDetailsForm.invalid" 
                        (click)="goToNextStep()">
                  Next: Review
                  <mat-icon>arrow_forward</mat-icon>
                </button>
              </div>
            </form>
          </mat-step>

          <!-- Step 2: Review -->
          <mat-step label="Review Claim">
            <div class="review-section">
              <h3>Review Your Claim</h3>
              
              <div class="review-item">
                <span class="review-label">Claim Type:</span>
                <span class="review-value">
                  {{ getClaimTypeLabel(claimDetailsForm.get('type')?.value) }}
                </span>
              </div>

              <div class="review-item">
                <span class="review-label">Policy Number:</span>
                <span class="review-value">{{ claimDetailsForm.get('policyNumber')?.value }}</span>
              </div>

              <div class="review-item">
                <span class="review-label">Amount:</span>
                <span class="review-value">
                  \${{ claimDetailsForm.get('amount')?.value | number:'1.2-2' }}
                </span>
              </div>

              <div class="review-item">
                <span class="review-label">Description:</span>
                <span class="review-value">{{ claimDetailsForm.get('description')?.value }}</span>
              </div>
            </div>

            <div class="step-actions">
              <button mat-button (click)="goToPreviousStep()">
                <mat-icon>arrow_back</mat-icon>
                Back
              </button>
              <button mat-raised-button color="primary" (click)="goToNextStep()">
                Next: Submit
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </mat-step>

          <!-- Step 3: Submit -->
          <mat-step label="Submit Claim">
            <div class="submit-section">
              <div class="submit-icon">
                <mat-icon>assignment_turned_in</mat-icon>
              </div>
              <h3>Ready to Submit</h3>
              <p>Please review all information and submit your claim.</p>
              
              <div class="submit-warning">
                <mat-icon>info</mat-icon>
                <span>Once submitted, you cannot modify the claim details.</span>
              </div>
            </div>

            <div class="step-actions">
              <button mat-button (click)="goToPreviousStep()" [disabled]="submitting">
                <mat-icon>arrow_back</mat-icon>
                Back
              </button>
              <button mat-raised-button color="primary" (click)="submitClaim()" 
                      [disabled]="submitting">
                <mat-spinner diameter="20" *ngIf="submitting"></mat-spinner>
                <mat-icon *ngIf="!submitting">send</mat-icon>
                {{ submitting ? 'Submitting...' : 'Submit Claim' }}
              </button>
            </div>
          </mat-step>
        </mat-horizontal-stepper>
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

    .stepper-card {
      padding: 20px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .step-actions {
      margin-top: 24px;
      display: flex;
      gap: 12px;
    }

    .review-section {
      margin: 20px 0;
    }

    .review-item {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }

    .review-item:last-child {
      border-bottom: none;
    }

    .review-label {
      font-weight: 500;
      color: #666;
      flex: 0 0 150px;
    }

    .review-value {
      flex: 1;
      text-align: right;
      font-weight: 400;
    }

    .submit-section {
      text-align: center;
      padding: 40px 20px;
    }

    .submit-icon {
      margin-bottom: 20px;
    }

    .submit-icon mat-icon {
      font-size: 4em;
      width: 1em;
      height: 1em;
      color: #4caf50;
    }

    .submit-warning {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background-color: #fff3cd;
      color: #856404;
      padding: 12px;
      border-radius: 4px;
      margin: 20px 0;
    }

    mat-spinner {
      margin-right: 8px;
    }

    mat-option mat-icon {
      margin-right: 8px;
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
      }

      .review-item {
        flex-direction: column;
        gap: 4px;
      }

      .review-label {
        flex: none;
      }

      .review-value {
        text-align: left;
      }
    }
  `]
})
export class CreateClaimComponent {
  @ViewChild('stepper') stepper!: MatStepper;
  claimDetailsForm: FormGroup;
  submitting = false;
  currentStep = 0;

  claimTypes = [
    { value: ClaimType.HEALTH, label: 'Health Insurance', icon: 'local_hospital' },
    { value: ClaimType.AUTO, label: 'Auto Insurance', icon: 'directions_car' },
    { value: ClaimType.HOME, label: 'Home Insurance', icon: 'home' },
    { value: ClaimType.LIFE, label: 'Life Insurance', icon: 'favorite' }
  ];

  constructor(
    private fb: FormBuilder,
    private claimsService: ClaimsService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    console.log('CreateClaimComponent initialized');
    this.claimDetailsForm = this.fb.group({
      type: ['', Validators.required],
      policyNumber: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      description: ['', Validators.required]
    });
  }

  getClaimTypeLabel(type: ClaimType): string {
    const claimType = this.claimTypes.find(t => t.value === type);
    return claimType ? claimType.label : type;
  }

  goToNextStep() {
    this.currentStep = Math.min(this.currentStep + 1, 2);
  }

  goToPreviousStep() {
    this.currentStep = Math.max(this.currentStep - 1, 0);
  }

  submitClaim() {
    if (this.claimDetailsForm.valid) {
      this.submitting = true;
      
      const claimRequest: CreateClaimRequest = this.claimDetailsForm.value;
      
      this.claimsService.createClaim(claimRequest).subscribe({
        next: (claim) => {
          this.submitting = false;
          this.snackBar.open('Claim submitted successfully!', 'Close', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/claims', claim.id]);
        },
        error: (error) => {
          this.submitting = false;
          this.snackBar.open('Error submitting claim. Please try again.', 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/claims']);
  }
}

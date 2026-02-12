import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { DashboardService, DashboardMetrics } from '../../shared/services/dashboard.service';
// import { BaseChartDirective } from 'ng2-charts';
// import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatGridListModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    // BaseChartDirective
  ],
  template: `
    <div class="enterprise-container">
      <h1>Dashboard</h1>
      
      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner></mat-spinner>
        <p>Loading dashboard metrics...</p>
      </div>

      <div *ngIf="!loading && !metrics" class="error-state">
        <mat-icon>error</mat-icon>
        <h3>Unable to Load Dashboard</h3>
        <p>Failed to load dashboard metrics. Please check the console for errors.</p>
        <button mat-raised-button color="primary" (click)="loadMetrics()">
          Retry
        </button>
      </div>

      <div *ngIf="!loading && metrics" class="dashboard-content">
        <!-- KPI Cards -->
        <mat-grid-list cols="4" rowHeight="200px" gutterSize="20px" class="kpi-grid">
          <mat-grid-tile>
            <mat-card class="kpi-card">
              <mat-icon class="kpi-icon total">assessment</mat-icon>
              <div class="kpi-value">{{ metrics.totalClaims }}</div>
              <div class="kpi-label">Total Claims</div>
            </mat-card>
          </mat-grid-tile>
          
          <mat-grid-tile>
            <mat-card class="kpi-card">
              <mat-icon class="kpi-icon pending">schedule</mat-icon>
              <div class="kpi-value status-pending">{{ metrics.pendingClaims }}</div>
              <div class="kpi-label">Pending Claims</div>
            </mat-card>
          </mat-grid-tile>
          
          <mat-grid-tile>
            <mat-card class="kpi-card">
              <mat-icon class="kpi-icon approved">check_circle</mat-icon>
              <div class="kpi-value status-approved">{{ metrics.approvedClaims }}</div>
              <div class="kpi-label">Approved Claims</div>
            </mat-card>
          </mat-grid-tile>
          
          <mat-grid-tile>
            <mat-card class="kpi-card">
              <mat-icon class="kpi-icon rejected">cancel</mat-icon>
              <div class="kpi-value status-rejected">{{ metrics.rejectedClaims }}</div>
              <div class="kpi-label">Rejected Claims</div>
            </mat-card>
          </mat-grid-tile>
        </mat-grid-list>

        <!-- Charts Section -->
        <div class="charts-section">
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Claims by Status</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <div class="chart-placeholder">
                  <mat-icon>pie_chart</mat-icon>
                  <p>Chart visualization will be available soon</p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stats-card">
            <mat-card-header>
              <mat-card-title>Financial Summary</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="stat-item">
                <span class="stat-label">Total Amount:</span>
                <span class="stat-value">\${{ metrics.totalAmount | number:'1.2-2' }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Average Claim:</span>
                <span class="stat-value">\${{ metrics.averageAmount | number:'1.2-2' }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Under Review:</span>
                <span class="stat-value status-under-review">{{ metrics.underReviewClaims }}</span>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-content {
      margin-top: 20px;
    }

    .kpi-grid {
      margin-bottom: 30px;
    }

    .kpi-card {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      position: relative;
    }

    .kpi-icon {
      font-size: 2em;
      margin-bottom: 10px;
      opacity: 0.7;
    }

    .kpi-icon.total { color: #1976d2; }
    .kpi-icon.pending { color: #ff9800; }
    .kpi-icon.approved { color: #4caf50; }
    .kpi-icon.rejected { color: #f44336; }

    .charts-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 20px;
    }

    .chart-card, .stats-card {
      height: 400px;
    }

    .chart-container {
      height: 300px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .loading-spinner {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 200px;
      gap: 16px;
    }

    .error-state {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 300px;
      gap: 16px;
      text-align: center;
    }

    .error-state mat-icon {
      font-size: 4em;
      width: 1em;
      height: 1em;
      color: #f44336;
    }

    .chart-placeholder {
      text-align: center;
      color: #666;
    }

    .chart-placeholder mat-icon {
      font-size: 4em;
      width: 1em;
      height: 1em;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    .stat-item {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }

    .stat-item:last-child {
      border-bottom: none;
    }

    .stat-label {
      font-weight: 500;
      color: #666;
    }

    .stat-value {
      font-weight: 600;
      font-size: 1.1em;
    }

    @media (max-width: 768px) {
      .kpi-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      
      .charts-section {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  loading = true;
  metrics: DashboardMetrics | null = null;

  // Chart configuration (temporarily disabled)
  // doughnutChartType: ChartType = 'doughnut';
  // doughnutChartData: ChartData<'doughnut'> = {
  //   labels: [],
  //   datasets: [{
  //     data: [],
  //     backgroundColor: ['#ff9800', '#4caf50', '#f44336', '#2196f3'],
  //     borderWidth: 2,
  //     borderColor: '#fff'
  //   }]
  // };

  // doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   plugins: {
  //     legend: {
  //       position: 'bottom',
  //     }
  //   }
  // };

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.loadMetrics();
  }

  loadMetrics() {
    console.log('Loading dashboard metrics...');
    this.dashboardService.getMetrics().subscribe({
      next: (metrics) => {
        console.log('Dashboard metrics loaded:', metrics);
        this.metrics = metrics;
        // this.updateChartData();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading metrics:', error);
        this.loading = false;
      }
    });
  }

  // private updateChartData() {
  //   if (this.metrics) {
  //     this.doughnutChartData = {
  //       labels: this.metrics.claimsByStatus.map(item => 
  //         item.status.replace('_', ' ').toUpperCase()
  //       ),
  //       datasets: [{
  //         data: this.metrics.claimsByStatus.map(item => item.count),
  //         backgroundColor: ['#ff9800', '#4caf50', '#f44336', '#2196f3'],
  //         borderWidth: 2,
  //         borderColor: '#fff'
  //       }]
  //     };
  //   }
  // }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface DashboardMetrics {
  totalClaims: number;
  pendingClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  underReviewClaims: number;
  claimsByStatus: Array<{ status: string; count: number }>;
  totalAmount: number;
  averageAmount: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = `${environment.apiUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  getMetrics(): Observable<DashboardMetrics> {
    console.log('DashboardService: Making API call to:', `${environment.apiUrl}/dashboard/metrics`);
    console.log('DashboardService: Environment config:', environment);
    
    return this.http.get<DashboardMetrics>(`${environment.apiUrl}/dashboard/metrics`).pipe(
      tap(data => {
        console.log('DashboardService: API response received:', data);
        console.log('DashboardService: Response type:', typeof data);
      }),
      catchError(error => {
        console.error('DashboardService: API error details:', {
          message: error.message,
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          error: error.error,
          headers: error.headers
        });
        throw error;
      })
    );
  }
}

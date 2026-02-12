import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Claim, CreateClaimRequest, UpdateClaimStatusRequest } from '../models/claim.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClaimsService {
  private apiUrl = `${environment.apiUrl}/claims`;

  constructor(private http: HttpClient) {}

  getClaims(): Observable<Claim[]> {
    console.log('ClaimsService: Making API call to:', `${environment.apiUrl}/claims`);
    return this.http.get<Claim[]>(`${environment.apiUrl}/claims`).pipe(
      tap(data => console.log('ClaimsService: API response:', data)),
      catchError(error => {
        console.error('ClaimsService: API error:', error);
        throw error;
      })
    );
  }

  getClaim(id: string): Observable<Claim> {
    console.log('ClaimsService: Making API call to:', `${this.apiUrl}/${id}`);
    return this.http.get<Claim>(`${this.apiUrl}/${id}`).pipe(
      tap(data => console.log('ClaimsService: API response:', data)),
      catchError(error => {
        console.error('ClaimsService: API error:', error);
        throw error;
      })
    );
  }

  createClaim(claim: CreateClaimRequest): Observable<Claim> {
    return this.http.post<Claim>(this.apiUrl, claim);
  }

  updateClaimStatus(id: string, statusUpdate: UpdateClaimStatusRequest): Observable<Claim> {
    console.log('ClaimsService: Updating claim status:', id, statusUpdate);
    return this.http.put<Claim>(`${this.apiUrl}/${id}/status`, statusUpdate).pipe(
      tap(data => console.log('ClaimsService: Update response:', data)),
      catchError(error => {
        console.error('ClaimsService: Update error:', error);
        throw error;
      })
    );
  }
}

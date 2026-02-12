import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-test',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  template: `
    <div style="padding: 20px;">
      <h1>Test Component - HTTP Debug</h1>
      <p>This confirms that routing is working.</p>
      
      <button mat-raised-button color="primary" (click)="testAPI()">
        Test API Call
      </button>
      
      <div *ngIf="result" style="margin-top: 20px;">
        <h3>API Result:</h3>
        <pre>{{ result | json }}</pre>
      </div>
      
      <div *ngIf="error" style="margin-top: 20px; color: red;">
        <h3>API Error:</h3>
        <pre>{{ error | json }}</pre>
      </div>
    </div>
  `
})
export class TestComponent implements OnInit {
  result: any = null;
  error: any = null;

  constructor(private http: HttpClient) {
    console.log('TestComponent initialized');
  }

  ngOnInit() {
    console.log('TestComponent ngOnInit');
  }

  testAPI() {
    console.log('Testing API call...');
    this.result = null;
    this.error = null;
    
    this.http.get('http://localhost:3000/dashboard/metrics').subscribe({
      next: (data) => {
        console.log('API Success:', data);
        this.result = data;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.error = err;
      }
    });
  }
}

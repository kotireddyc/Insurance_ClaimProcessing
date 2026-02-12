import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const AuthGuard = () => {
  // Bypass authentication for development - always return true
  return true;
  
  // Original authentication logic (commented out for bypass)
  // const authService = inject(AuthService);
  // const router = inject(Router);

  // if (authService.isAuthenticated()) {
  //   return true;
  // }

  // router.navigate(['/login']);
  // return false;
};

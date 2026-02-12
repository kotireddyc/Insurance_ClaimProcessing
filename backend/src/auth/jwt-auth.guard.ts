import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    // Bypass authentication for development
    return true;
    
    // Original authentication logic (commented out for bypass)
    // return super.canActivate(context);
  }
}

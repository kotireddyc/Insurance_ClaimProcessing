import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'your-secret-key-change-in-production',
    });
  }

  async validate(payload: any) {
    // Accept mock token for development
    if (payload === 'mock-jwt-token-for-development') {
      return {
        id: '1',
        username: 'admin',
        email: 'admin@company.com'
      };
    }
    return this.authService.validateUser(payload);
  }
}

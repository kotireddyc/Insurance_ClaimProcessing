import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async login(loginDto: LoginDto) {
    // Mock user validation - in production, validate against database
    const { username, password } = loginDto;
    
    if (username === 'admin' && password === 'password') {
      const user = {
        id: '1',
        username: 'admin',
        email: 'admin@company.com',
      };

      const payload = { sub: user.id, username: user.username };
      
      return {
        access_token: await this.jwtService.signAsync(payload),
        user,
      };
    }

    throw new UnauthorizedException('Invalid credentials');
  }

  async validateUser(payload: any) {
    // Mock user validation - in production, fetch from database
    return {
      id: payload.sub,
      username: payload.username,
      email: 'admin@company.com',
    };
  }
}

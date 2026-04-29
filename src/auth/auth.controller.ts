import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto } from './dto/auth.dto';
import type { AuthTokens } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(200)
  @Post('login')
  login(@Body() payload: LoginDto): AuthTokens {
    return this.authService.login(payload.email, payload.password);
  }

  @HttpCode(200)
  @Post('refresh')
  refresh(@Body() payload: RefreshTokenDto): AuthTokens {
    return this.authService.refresh(payload.refreshToken);
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { UsersService } from '../users/users.service';
import type { User } from '../users/entities/user.entity';

interface TokenPayload {
  sub: number;
  email: string;
  type: 'access' | 'refresh';
  exp: number;
}

export interface AuthUser {
  id?: number;
  name: string;
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

@Injectable()
export class AuthService {
  private readonly accessTokenSecret =
    process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret';
  private readonly refreshTokenSecret =
    process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret';

  constructor(private readonly usersService: UsersService) {}

  login(email: string, password: string): AuthTokens {
    const user = this.usersService.findByEmail(email);

    if (!user || !this.usersService.validatePassword(user, password)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateTokens(user);
  }

  refresh(refreshToken: string): AuthTokens {
    const payload = this.verifyToken(refreshToken, this.refreshTokenSecret);

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = this.usersService.findByEmail(payload.email);

    if (!user || user.id !== payload.sub) {
      throw new UnauthorizedException('User not found');
    }

    return this.generateTokens(user);
  }

  private generateTokens(user: User): AuthTokens {
    const payload = {
      sub: user.id ?? 0,
      email: user.email,
    };

    return {
      accessToken: this.signToken(
        { ...payload, type: 'access' },
        this.accessTokenSecret,
        '15m',
      ),
      refreshToken: this.signToken(
        { ...payload, type: 'refresh' },
        this.refreshTokenSecret,
        '7d',
      ),
      user: this.toAuthUser(user),
    };
  }

  private toAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }

  private signToken(
    payload: Omit<TokenPayload, 'exp'>,
    secret: string,
    expiresIn: '15m' | '7d',
  ): string {
    const header = { alg: 'HS256', typ: 'JWT' };
    const exp = Math.floor(Date.now() / 1000) + this.toSeconds(expiresIn);
    const body: TokenPayload = { ...payload, exp };
    const encodedHeader = this.base64UrlEncode(JSON.stringify(header));
    const encodedBody = this.base64UrlEncode(JSON.stringify(body));
    const signature = this.sign(`${encodedHeader}.${encodedBody}`, secret);

    return `${encodedHeader}.${encodedBody}.${signature}`;
  }

  private verifyToken(token: string, secret: string): TokenPayload {
    const [encodedHeader, encodedBody, signature] = token.split('.');

    if (!encodedHeader || !encodedBody || !signature) {
      throw new UnauthorizedException('Invalid token');
    }

    const expectedSignature = this.sign(
      `${encodedHeader}.${encodedBody}`,
      secret,
    );

    if (!this.safeCompare(signature, expectedSignature)) {
      throw new UnauthorizedException('Invalid token signature');
    }

    const payload = JSON.parse(
      this.base64UrlDecode(encodedBody),
    ) as TokenPayload;

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Token expired');
    }

    return payload;
  }

  private sign(value: string, secret: string): string {
    return createHmac('sha256', secret).update(value).digest('base64url');
  }

  private safeCompare(value: string, expected: string): boolean {
    const valueBuffer = Buffer.from(value);
    const expectedBuffer = Buffer.from(expected);

    return (
      valueBuffer.length === expectedBuffer.length &&
      timingSafeEqual(valueBuffer, expectedBuffer)
    );
  }

  private base64UrlEncode(value: string): string {
    return Buffer.from(value).toString('base64url');
  }

  private base64UrlDecode(value: string): string {
    return Buffer.from(value, 'base64url').toString('utf8');
  }

  private toSeconds(value: '15m' | '7d'): number {
    const unit = value.at(-1);
    const amount = Number(value.slice(0, -1));

    if (unit === 'm') {
      return amount * 60;
    }

    return amount * 24 * 60 * 60;
  }
}

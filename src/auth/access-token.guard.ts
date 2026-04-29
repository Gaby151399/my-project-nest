import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import type { Request } from 'express';

interface TokenPayload {
  sub: number;
  email: string;
  type: 'access' | 'refresh';
  exp: number;
}

@Injectable()
export class AccessTokenGuard implements CanActivate {
  private readonly accessTokenSecret =
    process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret';

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractBearerToken(request);
    const payload = this.verifyToken(token);

    if (payload.type !== 'access') {
      throw new UnauthorizedException('Access token required');
    }

    return true;
  }

  private extractBearerToken(request: Request): string {
    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const [type, token] = authorization.split(' ');

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Bearer token required');
    }

    return token;
  }

  private verifyToken(token: string): TokenPayload {
    const [encodedHeader, encodedBody, signature] = token.split('.');

    if (!encodedHeader || !encodedBody || !signature) {
      throw new UnauthorizedException('Invalid token');
    }

    const expectedSignature = this.sign(
      `${encodedHeader}.${encodedBody}`,
      this.accessTokenSecret,
    );

    if (!this.safeCompare(signature, expectedSignature)) {
      throw new UnauthorizedException('Invalid token signature');
    }

    const payload = this.parsePayload(encodedBody);

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Token expired');
    }

    return payload;
  }

  private parsePayload(encodedBody: string): TokenPayload {
    try {
      return JSON.parse(
        Buffer.from(encodedBody, 'base64url').toString('utf8'),
      ) as TokenPayload;
    } catch {
      throw new UnauthorizedException('Invalid token payload');
    }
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
}

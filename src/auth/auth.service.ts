import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenDto } from './dto/refreshTokenDto';
import { createHash, randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}
  async register(registerDto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }
    const saltOrRounds = 10;
    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      saltOrRounds,
    );
    const user = await this.prisma.user.create({
      data: {
        name: registerDto.name,
        email: registerDto.email,
        passwordHash: hashedPassword,
      },
    });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });
    if (
      !user ||
      !(await bcrypt.compare(loginDto.password, user.passwordHash))
    ) {
      throw new UnauthorizedException();
    }
    const payload = { sub: user.id, email: user.email, jti: randomUUID() };
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: '7d',
    });
    const hashedRefreshToken = createHash('sha256')
      .update(refreshToken)
      .digest('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await this.prisma.refreshToken.create({
      data: {
        token: hashedRefreshToken,
        userId: user.id,
        expiresAt,
      },
    });
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }
  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;
    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const userId = payload.sub;
    const hashedIncoming = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    const validToken = await this.prisma.refreshToken.findFirst({
      where: {
        userId,
        token: hashedIncoming,
        expiresAt: { gt: new Date() },
      },
    });

    if (!validToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.prisma.refreshToken.delete({ where: { id: validToken.id } });

    const newPayload = { sub: userId, email: payload.email, jti: randomUUID() };
    const newAccessToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: '15m',
    });
    const newRefreshToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: '7d',
    });
    const hashedNewRefreshToken = createHash('sha256')
      .update(newRefreshToken)
      .digest('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: { token: hashedNewRefreshToken, userId, expiresAt },
    });

    return { access_token: newAccessToken, refresh_token: newRefreshToken };
  }

  async logout(refreshToken: string) {
    const payload = await this.jwtService
      .verifyAsync(refreshToken)
      .catch(() => null);
    if (!payload) {
      return;
    }

    const hashedToken = createHash('sha256').update(refreshToken).digest('hex');

    await this.prisma.refreshToken.deleteMany({
      where: { userId: payload.sub, token: hashedToken },
    });
  }
}

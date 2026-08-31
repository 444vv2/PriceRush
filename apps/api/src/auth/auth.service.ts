import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { and, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '../../../../packages/shared-types/schema';
import { users, oauthAccounts } from '../../../../packages/shared-types/schema';
import type { OAuthProfile } from './strategies/google.strategy';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly jwtService: JwtService,
  ) {}

  async validateOAuthLogin(profile: OAuthProfile) {
    const [existingAccount] = await this.db
      .select()
      .from(oauthAccounts)
      .where(
        and(
          eq(oauthAccounts.provider, profile.provider),
          eq(oauthAccounts.providerAccountId, profile.providerAccountId),
        ),
      );

    if (existingAccount) {
      const [user] = await this.db
        .select()
        .from(users)
        .where(eq(users.id, existingAccount.userId));
      return user;
    }

    let [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, profile.email));

    if (!user) {
      [user] = await this.db
        .insert(users)
        .values({
          email: profile.email,
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
        })
        .returning();
    }

    await this.db.insert(oauthAccounts).values({
      userId: user.id,
      provider: profile.provider,
      providerAccountId: profile.providerAccountId,
    });

    return user;
  }

  issueTokens(userId: string) {
    const accessToken = this.jwtService.sign(
      { sub: userId },
      { secret: process.env.JWT_SECRET, expiresIn: '15m' },
    );
    const refreshToken = this.jwtService.sign(
      { sub: userId },
      { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' },
    );
    return { accessToken, refreshToken };
  }

  verifyRefreshToken(token: string): { sub: string } {
    return this.jwtService.verify(token, {
      secret: process.env.JWT_REFRESH_SECRET,
    });
  }

  async findUserById(id: string) {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user ?? null;
  }
}

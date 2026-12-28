import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { and, eq, lt, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import { isUniqueViolation } from '../db/is-unique-violation';
import * as schema from '@pricerush/shared-types';
import {
  users,
  oauthAccounts,
  telegramLinkTokens,
} from '@pricerush/shared-types';
import type { OAuthProfile } from './strategies/google.strategy';

const SALT_ROUNDS = 10;
export const OAUTH_EMAIL_TAKEN = 'account_exists';
const EMAIL_TAKEN = 'An account with this email already exists.';
const INVALID_LOGIN = 'Invalid email or password.';
// Compared against when there is no password hash, so a login for an unknown
// or OAuth-only email takes as long as one for a password account.
const DUMMY_HASH = bcrypt.hashSync('pricerush-no-such-password', SALT_ROUNDS);
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores everything after this
const MAX_EMAIL_LENGTH = 254; // longest address SMTP can deliver to


/** Emails are compared and stored lower-case: "Ann@x.com" and "ann@x.com" are one user. */
export const normalizeEmail = (email: string) => email.trim().toLowerCase();
// Matches rows stored before emails were lower-cased, too.
const emailEquals = (email: string) => sql`lower(${users.email}) = ${normalizeEmail(email)}`;

function assertValidCredentials(email: string, password: string) {
  // The length goes first: the pattern backtracks quadratically on long input.
  const isValidEmail =
    typeof email === 'string' &&
    email.length <= MAX_EMAIL_LENGTH &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!isValidEmail) {
    throw new BadRequestException('Invalid email');
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw new BadRequestException(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    );
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    throw new BadRequestException(
      `Password must be at most ${MAX_PASSWORD_BYTES} bytes`,
    );
  }
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly jwtService: JwtService,
  ) {}

  async validateOAuthLogin(profile: OAuthProfile) {
    try {
      return await this.findOrCreateOAuthUser(profile);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      // A parallel sign-in has just created the account: find it.
      return this.findOrCreateOAuthUser(profile);
    }
  }

  private async findOrCreateOAuthUser(profile: OAuthProfile) {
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

    const [sameEmail] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(emailEquals(profile.email));

    // A provider account is linked only by its own id, never by email: a
    // provider may let anyone claim an unverified address and would then
    // open the victim's account.
    if (sameEmail) {
      throw new ConflictException(OAUTH_EMAIL_TAKEN);
    }

    // Both rows or neither: a user without the link could never sign in again,
    // because the email check above would refuse them.
    return this.db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          email: normalizeEmail(profile.email),
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
        })
        .returning();

      await tx.insert(oauthAccounts).values({
        userId: user.id,
        provider: profile.provider,
        providerAccountId: profile.providerAccountId,
      });

      return user;
    });
  }

  async registerWithPassword(
    email: string,
    password: string,
    displayName: string,
  ) {
    assertValidCredentials(email, password);

    const [existingUser] = await this.db
      .select()
      .from(users)
      .where(emailEquals(email));

    // Any existing account blocks registration. Setting a password on an
    // OAuth-only account here would hand it to whoever knows the email.
    if (existingUser) {
      throw new ConflictException(EMAIL_TAKEN);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const [user] = await this.db
      .insert(users)
      .values({ email: normalizeEmail(email), displayName, passwordHash })
      .returning()
      .catch((error: unknown) => {
        // A parallel registration passed the check above, too.
        throw isUniqueViolation(error) ? new ConflictException(EMAIL_TAKEN) : error;
      });
    return user;
  }

  async validatePasswordLogin(email: string, password: string) {
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new UnauthorizedException(INVALID_LOGIN);
    }

    // Several rows only for accounts made before emails were lower-cased
    // ("Ann@x.com" and "ann@x.com"); the password tells which one is meant.
    const candidates = await this.db
      .select()
      .from(users)
      .where(emailEquals(email));

    for (const user of candidates) {
      if (user.passwordHash && (await bcrypt.compare(password, user.passwordHash))) {
        return user;
      }
    }

    // One message and at least one bcrypt comparison for every failure, so the
    // response does not reveal whether the email exists or which provider it uses.
    if (!candidates.some((user) => user.passwordHash)) {
      await bcrypt.compare(password, DUMMY_HASH);
    }
    throw new UnauthorizedException(INVALID_LOGIN);
  }

  /** Sets the avatar and returns the previous one, so its file can be removed. */
  async updateAvatar(userId: string, avatarUrl: string): Promise<string | null> {
    return this.db.transaction(async (tx) => {
      // The row lock makes parallel uploads take turns, so each one gets the
      // avatar it really replaced and no file is left behind.
      const [current] = await tx
        .select({ avatarUrl: users.avatarUrl })
        .from(users)
        .where(eq(users.id, userId))
        .for('update');
      if (!current) throw new UnauthorizedException();
      await tx.update(users).set({ avatarUrl }).where(eq(users.id, userId));
      return current.avatarUrl;
    });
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

  async generateTelegramLink(userId: string) {
    const token = randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Every request adds a row; clear the ones that can no longer be used.
    await this.db
      .delete(telegramLinkTokens)
      .where(and(eq(telegramLinkTokens.userId, userId), lt(telegramLinkTokens.expiresAt, new Date())));

    // Only the hash is stored, so a database copy cannot redeem the link.
    // Must match hashLinkToken in apps/notifier telegram-link.service.
    await this.db.insert(telegramLinkTokens).values({
      userId,
      token: createHash('sha256').update(token).digest('hex'),
      expiresAt,
    });

    // || not ??: an empty TELEGRAM_BOT_USERNAME= in .env must count as unset.
    const botName =
      process.env.TELEGRAM_BOT_USERNAME ||
      process.env.TELEGRAM_BOT_NAME ||
      'PriceRushBot';

    return {
      token,
      link: `https://t.me/${botName}?start=${token}`,
      expiresAt,
    };
  }

  async unlinkTelegram(userId: string) {
    await this.db
      .update(users)
      .set({ telegramChatId: null })
      .where(eq(users.id, userId));

    return { success: true };
  }
}


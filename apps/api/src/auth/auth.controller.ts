import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { basename, join } from 'path';
import { unlink } from 'fs/promises';
import type { Request, Response } from 'express';
import { AuthService, OAUTH_EMAIL_TAKEN } from './auth.service';
import { OAuthErrorFilter } from './oauth-error.filter';
import { finishOAuthState } from './oauth-state';
import { avatarExtension, isImageFile } from './avatar-file';
import { JwtAuthGuard } from './jwt-auth.guard';
import { GoogleAuthGuard } from './google-auth.guard';
import { GithubAuthGuard } from './github-auth.guard';
import type { OAuthProfile } from './strategies/google.strategy';

const AVATAR_DIR = './uploads/avatars';
const AVATAR_URL_PREFIX = '/uploads/avatars/';
const ONLY_IMAGES = 'Only JPEG, PNG, WebP or GIF images are allowed';
const OAUTH_STATE_MISMATCH = 'sign_in_expired';
const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
};

interface RegisterBody {
  email: string;
  password: string;
  name: string;
}

interface LoginBody {
  email: string;
  password: string;
}

/** A request without a body: the service refuses the missing fields. */
const NO_BODY = {} as RegisterBody;

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleAuth() {}

  @Get('google/callback')
  @UseFilters(OAuthErrorFilter)
  @UseGuards(GoogleAuthGuard)
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    return this.handleOAuthCallback(req, res);
  }

  @Get('github')
  @UseGuards(GithubAuthGuard)
  githubAuth() {}

  @Get('github/callback')
  @UseFilters(OAuthErrorFilter)
  @UseGuards(GithubAuthGuard)
  async githubCallback(@Req() req: Request, @Res() res: Response) {
    return this.handleOAuthCallback(req, res);
  }

  @Post('register')
  async register(
    @Body() body: RegisterBody = NO_BODY,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.registerWithPassword(
      body.email,
      body.password,
      body.name,
    );
    return this.issueSession(user.id, res);
  }

  @Post('login')
  async login(
    @Body() body: LoginBody = NO_BODY,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.validatePasswordLogin(
      body.email,
      body.password,
    );
    return this.issueSession(user.id, res);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
    return { success: true };
  }

  @Post('avatar')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: AVATAR_DIR,
        filename: (_req, file, callback) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          callback(null, `${uniqueSuffix}${avatarExtension(file.mimetype)}`);
        },
      }),
      fileFilter: (_req, file, callback) => {
        if (!avatarExtension(file.mimetype)) {
          callback(new BadRequestException(ONLY_IMAGES), false);
          return;
        }
        callback(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadAvatar(
    @Req() req: Request,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Attach an image in the "avatar" field');
    }
    const { userId } = req.user as { userId: string };
    const avatarUrl = `${AVATAR_URL_PREFIX}${file.filename}`;
    let previous: string | null;
    try {
      if (!(await isImageFile(file.path))) {
        throw new BadRequestException(ONLY_IMAGES);
      }
      previous = await this.authService.updateAvatar(userId, avatarUrl);
    } catch (err) {
      // multer has already written the file, but nothing refers to it now.
      await unlink(file.path).catch(() => undefined);
      throw err;
    }

    // The old upload is no longer referenced; OAuth avatars are external URLs.
    if (previous?.startsWith(AVATAR_URL_PREFIX)) {
      await unlink(join(AVATAR_DIR, basename(previous))).catch(() => undefined);
    }
    return { avatarUrl };
  }

  private issueSession(userId: string, res: Response) {
    const { accessToken, refreshToken } = this.authService.issueTokens(userId);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    });
    return { accessToken };
  }

  private redirectToLogin(res: Response, error: string) {
    const loginUrl = new URL(`${process.env.FRONTEND_URL}/login`);
    loginUrl.searchParams.set('error', error);
    res.redirect(loginUrl.toString());
  }

  private async handleOAuthCallback(req: Request, res: Response) {
    const returnTo = finishOAuthState(req, res);
    if (returnTo === null) {
      return this.redirectToLogin(res, OAUTH_STATE_MISMATCH);
    }

    const profile = req.user as OAuthProfile;
    let user: Awaited<ReturnType<AuthService['validateOAuthLogin']>>;
    try {
      user = await this.authService.validateOAuthLogin(profile);
    } catch (err) {
      if (err instanceof ConflictException) {
        return this.redirectToLogin(res, OAUTH_EMAIL_TAKEN);
      }
      throw err;
    }
    // Only the httpOnly refresh cookie is set here; the callback page exchanges
    // it for an access token, so no token ends up in the URL, history or logs.
    this.issueSession(user.id, res);

    const redirectUrl = new URL(`${process.env.FRONTEND_URL}/auth/callback`);
    redirectUrl.searchParams.set('returnTo', returnTo);

    res.redirect(redirectUrl.toString());
  }

  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    // A visitor who never signed in is not an error; a 401 would only fill
    // the browser console on every visit.
    if (!token) return { accessToken: null };
    let payload: { sub: string };
    try {
      payload = this.authService.verifyRefreshToken(token);
    } catch {
      throw new UnauthorizedException(
        'Refresh token not valid or expired. Please log in again.',
      );
    }
    return this.issueSession(payload.sub, res);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() req: Request) {
    const { userId } = req.user as { userId: string };
    const user = await this.authService.findUserById(userId);
    if (!user) throw new UnauthorizedException();
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      hasPassword: Boolean(user.passwordHash),
      telegramChatId: user.telegramChatId,
      isTelegramLinked: Boolean(user.telegramChatId),
    };
  }

  @Post('telegram/link')
  @UseGuards(JwtAuthGuard)
  async createTelegramLink(@Req() req: Request) {
    const { userId } = req.user as { userId: string };
    return this.authService.generateTelegramLink(userId);
  }

  @Post('telegram/unlink')
  @UseGuards(JwtAuthGuard)
  async unlinkTelegram(@Req() req: Request) {
    const { userId } = req.user as { userId: string };
    return this.authService.unlinkTelegram(userId);
  }
}

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { failedSignInUrl } from './oauth-state';

/**
 * For the provider callbacks: the browser itself opens them, so a cancelled or
 * failed sign-in must end on the login page, not on a JSON error.
 */
@Catch()
export class OAuthErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(OAuthErrorFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
    // Passport reports "Cancel" as Unauthorized; anything else is a real failure.
    if (!(error instanceof UnauthorizedException)) {
      this.logger.error('OAuth sign-in failed:', error);
    }
    const http = host.switchToHttp();
    http
      .getResponse<Response>()
      .redirect(failedSignInUrl(http.getRequest<Request>(), 'sign_in_failed'));
  }
}

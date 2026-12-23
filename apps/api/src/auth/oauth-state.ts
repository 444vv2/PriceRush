import type { ExecutionContext } from '@nestjs/common';
import { randomBytes } from 'crypto';
import type { Request, Response } from 'express';
import { safeReturnPath } from './return-path';

const STATE_COOKIE = 'oauthState';
const STATE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  // "lax" still sends the cookie when the provider redirects back.
  sameSite: 'lax' as const,
  // The callback may come through the site's /api proxy, not only to /auth.
  path: '/',
};
const STATE_MAX_AGE_MS = 10 * 60 * 1000;

/**
 * Options for the provider guards. When a sign-in starts, the state gets a
 * random value that is also kept in this browser's cookie; the callback, which
 * already carries a state, only reads it.
 */
export function oauthStateOptions(context: ExecutionContext): { state?: string } {
  const http = context.switchToHttp();
  const req = http.getRequest<Request>();
  if (req.query.state) return {};

  const nonce = randomBytes(16).toString('hex');
  http.getResponse<Response>().cookie(STATE_COOKIE, nonce, {
    ...STATE_COOKIE_OPTIONS,
    maxAge: STATE_MAX_AGE_MS,
  });
  const returnTo = Buffer.from(String(req.query.returnTo ?? '')).toString('base64url');
  return { state: `${nonce}.${returnTo}` };
}

/**
 * The path to return to, or null when the sign-in was not started in this
 * browser: someone else's callback link would log the visitor into their account.
 */
export function finishOAuthState(req: Request, res: Response): string | null {
  const expected = req.cookies?.[STATE_COOKIE];
  res.clearCookie(STATE_COOKIE, STATE_COOKIE_OPTIONS);

  const [nonce, returnTo = ''] = String(req.query.state ?? '').split('.');
  if (!expected || nonce !== expected) return null;
  return safeReturnPath(Buffer.from(returnTo, 'base64url').toString('utf-8'));
}

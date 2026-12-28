import { UnauthorizedException } from '@nestjs/common';
import { OAuthErrorFilter } from './oauth-error.filter';

describe('OAuthErrorFilter', () => {
  it('sends a cancelled sign-in back to the login page, keeping the requested page', () => {
    process.env.FRONTEND_URL = 'http://web.test';
    const redirect = jest.fn();
    const state = `nonce.${Buffer.from('/cart').toString('base64url')}`;
    new OAuthErrorFilter().catch(new UnauthorizedException(), {
      switchToHttp: () => ({ getResponse: () => ({ redirect }), getRequest: () => ({ query: { state } }) }),
    } as never);
    expect(redirect).toHaveBeenCalledWith('http://web.test/login?error=sign_in_failed&returnTo=%2Fcart');
  });
});

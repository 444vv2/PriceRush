import { UnauthorizedException } from '@nestjs/common';
import { OAuthErrorFilter } from './oauth-error.filter';

describe('OAuthErrorFilter', () => {
  it('sends a cancelled sign-in back to the login page', () => {
    process.env.FRONTEND_URL = 'http://web.test';
    const redirect = jest.fn();
    new OAuthErrorFilter().catch(new UnauthorizedException(), {
      switchToHttp: () => ({ getResponse: () => ({ redirect }) }),
    } as never);
    expect(redirect).toHaveBeenCalledWith('http://web.test/login?error=sign_in_failed');
  });
});

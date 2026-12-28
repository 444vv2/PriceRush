import { BadRequestException } from '@nestjs/common';
import { existsSync, mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { oauthStateOptions } from './oauth-state';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

describe('AuthController', () => {
  describe('OAuth callback', () => {
    beforeAll(() => {
      process.env.FRONTEND_URL = 'http://web.test';
    });

    /** Starts a sign-in the way the provider guards do: the cookie and the state. */
    const startSignIn = (returnTo?: string) => {
      const cookie = jest.fn();
      const { state } = oauthStateOptions({
        switchToHttp: () => ({
          getRequest: () => ({ query: { returnTo } }),
          getResponse: () => ({ cookie }),
        }),
      } as never);
      const [name, value] = cookie.mock.calls[0];
      return { state, cookies: { [name]: value } };
    };

    const callback = async (query: object, cookies: object) => {
      const validateOAuthLogin = jest.fn().mockResolvedValue({ id: 'u1' });
      const res = { cookie: jest.fn(), clearCookie: jest.fn(), redirect: jest.fn() };
      const controller = new AuthController({
        validateOAuthLogin,
        issueTokens: () => ({ accessToken: 'a', refreshToken: 'r' }),
      } as never);
      await controller.googleCallback({ query, cookies, user: {} } as never, res as never);
      return { validateOAuthLogin, res, url: res.redirect.mock.calls[0][0] };
    };

    it('signs in the browser that started the login', async () => {
      const { state, cookies } = startSignIn('/onboarding');
      const { res, url } = await callback({ state }, cookies);
      expect(res.cookie).toHaveBeenCalledWith('refreshToken', 'r', expect.anything());
      expect(url).toBe('http://web.test/auth/callback?returnTo=%2Fonboarding');
    });

    it.each([
      ['another browser', {}],
      ['a browser with its own sign-in under way', startSignIn().cookies],
    ])('refuses a callback link opened in %s', async (_case, cookies) => {
      const { validateOAuthLogin, res, url } = await callback({ state: startSignIn().state }, cookies);
      expect(validateOAuthLogin).not.toHaveBeenCalled();
      expect(res.cookie).not.toHaveBeenCalled();
      expect(url).toBe('http://web.test/login?error=sign_in_expired&returnTo=%2Fdashboard');
    });

    it('refuses a callback without a state', async () => {
      const { res } = await callback({}, startSignIn().cookies);
      expect(res.cookie).not.toHaveBeenCalled();
    });
  });

  it('refuses a login and a registration without a body', async () => {
    const controller = new AuthController(new AuthService({} as never, {} as never));
    await expect(controller.login(undefined, {} as never)).rejects.toMatchObject({ status: 401 });
    await expect(controller.register(undefined, {} as never)).rejects.toMatchObject({ status: 400 });
  });

  describe('uploadAvatar', () => {
    const upload = (content: Buffer, updateAvatar: jest.Mock) => {
      const path = join(mkdtempSync(join(tmpdir(), 'avatar-')), 'new.png');
      writeFileSync(path, content);
      const controller = new AuthController({ updateAvatar } as never);
      const result = controller.uploadAvatar(
        { user: { userId: 'u1' } } as never,
        { path, filename: 'new.png' } as never,
      );
      return { path, result };
    };

    it('keeps the file once the avatar is saved', async () => {
      const { path, result } = upload(PNG, jest.fn().mockResolvedValue(null));
      await expect(result).resolves.toEqual({ avatarUrl: '/uploads/avatars/new.png' });
      expect(existsSync(path)).toBe(true);
    });

    it('refuses and deletes a file that only claims to be an image', async () => {
      const updateAvatar = jest.fn();
      const { path, result } = upload(Buffer.from('<script>alert(1)</script>'), updateAvatar);
      await expect(result).rejects.toBeInstanceOf(BadRequestException);
      expect(updateAvatar).not.toHaveBeenCalled();
      expect(existsSync(path)).toBe(false);
    });

    it('deletes the file when the avatar cannot be saved', async () => {
      const { path, result } = upload(PNG, jest.fn().mockRejectedValue(new Error('db down')));
      await expect(result).rejects.toThrow('db down');
      expect(existsSync(path)).toBe(false);
    });
  });
});

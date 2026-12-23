import { BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';

const makeService = (db: object = {}) => new AuthService(db as never, {} as never);

describe('AuthService', () => {
  describe('registerWithPassword', () => {
    it.each([
      ['a malformed email', 'not-an-email', 'long-enough'],
      ['an overlong email', `${'a'.repeat(250)}@x.com`, 'long-enough'],
      ['a missing email', undefined, 'long-enough'],
      ['a short password', 'ann@x.com', 'short'],
      ['a password bcrypt would cut', 'ann@x.com', 'a'.repeat(73)],
      ['a password over 72 bytes but not 72 characters', 'ann@x.com', 'ж'.repeat(40)],
      ['a missing password', 'ann@x.com', undefined],
    ])('answers 400 to %s', async (_case, email, password) => {
      await expect(
        makeService().registerWithPassword(email as string, password as string, 'Ann'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });
});

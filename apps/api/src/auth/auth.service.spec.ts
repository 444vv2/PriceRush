import { BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';

const makeService = (db: object = {}) => new AuthService(db as never, {} as never);

/** A select query that resolves to the given rows whatever is chained on it. */
const selecting = (rows: object[]) => {
  const query = {
    from: () => query,
    where: () => query,
    for: () => query,
    then: (resolve: (rows: object[]) => unknown) => Promise.resolve(rows).then(resolve),
  };
  return query;
};

describe('AuthService', () => {
  describe('validateOAuthLogin', () => {
    it('creates the user and the provider link in one transaction', async () => {
      const tx = {
        insert: jest
          .fn()
          .mockReturnValueOnce({ values: () => ({ returning: async () => [{ id: 'u1' }] }) })
          .mockReturnValueOnce({ values: () => Promise.reject(new Error('link failed')) }),
      };
      const db = {
        select: () => selecting([]),
        insert: jest.fn(),
        transaction: (run: (t: typeof tx) => unknown) => run(tx),
      };

      await expect(
        makeService(db).validateOAuthLogin({
          provider: 'google',
          providerAccountId: 'g1',
          email: 'ann@x.com',
        }),
      ).rejects.toThrow('link failed');
      expect(tx.insert).toHaveBeenCalledTimes(2);
      expect(db.insert).not.toHaveBeenCalled();
    });
  });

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

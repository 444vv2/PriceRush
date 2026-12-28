import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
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

  describe('validatePasswordLogin', () => {
    const service = makeService({
      select: () =>
        selecting([
          { id: 'oauth-only', passwordHash: null },
          { id: 'first', passwordHash: bcrypt.hashSync('password-a', 4) },
          { id: 'second', passwordHash: bcrypt.hashSync('password-b', 4) },
        ]),
    });

    it.each([
      ['password-a', 'first'],
      ['password-b', 'second'],
    ])('finds the account %s belongs to among same-email rows', async (password, id) => {
      await expect(service.validatePasswordLogin('ann@x.com', password)).resolves.toMatchObject({ id });
    });

    it.each([
      [undefined, undefined],
      ['ann@x.com', undefined],
      [{}, 'password-a'],
    ])('refuses a malformed body: %p, %p', async (email, password) => {
      await expect(service.validatePasswordLogin(email as never, password as never)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('refuses a password no row has', async () => {
      await expect(service.validatePasswordLogin('ann@x.com', 'password-c')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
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

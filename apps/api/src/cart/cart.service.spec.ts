import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { CartService } from './cart.service';

/** Each query resolves to the next result, in the order the service asks. */
function setup(...results: object[][]) {
  const calls: string[] = [];
  const written: { quantity?: SQL }[] = [];
  const start = (name: string) => () => {
    calls.push(name);
    const rows = Promise.resolve(results.shift() ?? []);
    const query = Object.assign(rows, {
      from: () => query,
      set: (values: object) => {
        written.push(values);
        return query;
      },
      where: () => query,
      for: () => query,
      returning: () => query,
    });
    return query;
  };
  const tx = {
    select: start('select'),
    update: start('update'),
    delete: start('delete'),
  };
  const db = { transaction: (run: (t: typeof tx) => unknown) => run(tx) };
  return { calls, written, service: new CartService(db as never) };
}

describe('CartService', () => {
  it.each([0, -2])('refuses to add %p items', async (quantity) => {
    const db = { select: jest.fn(), insert: jest.fn(), update: jest.fn() };
    const service = new CartService(db as never);

    await expect(service.addItem('u1', 'p1', quantity)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(
      service.updateQuantity('u1', 'c1', quantity),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });

  it('adds a product in one statement, so parallel adds are all counted', async () => {
    const onConflictDoUpdate = jest.fn((_conflict: { set: { quantity: SQL } }) => ({
      returning: () => Promise.resolve([{ id: 'c1' }]),
    }));
    const db = { insert: () => ({ values: () => ({ onConflictDoUpdate }) }) };

    expect(await new CartService(db as never).addItem('u1', 'p1', 2)).toEqual({ id: 'c1' });
    const { quantity } = onConflictDoUpdate.mock.calls[0][0].set;
    expect(new PgDialect().sqlToQuery(quantity)).toMatchObject({
      sql: '"cart_items"."quantity" + $1',
      params: [2],
    });
  });

  describe('replaceProduct', () => {
    // The first query locks the user's row.
    const line = { id: 'c1', productId: 'p1', quantity: 2 };

    it('changes the product of the line', async () => {
      const replaced = { ...line, productId: 'p2' };
      const { calls, service } = setup([], [line], [], [replaced]);

      expect(await service.replaceProduct('u1', 'c1', 'p2')).toEqual(replaced);
      expect(calls).toEqual(['select', 'select', 'update', 'update']);
    });

    it('joins the line with the one that already has the product', async () => {
      const joined = { id: 'c2', productId: 'p2', quantity: 5 };
      const { calls, written, service } = setup([], [line], [joined]);

      expect(await service.replaceProduct('u1', 'c1', 'p2')).toEqual(joined);
      expect(calls).toEqual(['select', 'select', 'update', 'delete']);
      expect(new PgDialect().sqlToQuery(written[0].quantity!)).toMatchObject({
        sql: '"cart_items"."quantity" + $1',
        params: [2],
      });
    });

    it('leaves the line alone when the product is the same', async () => {
      const { calls, service } = setup([], [line]);

      expect(await service.replaceProduct('u1', 'c1', 'p1')).toEqual(line);
      expect(calls).toEqual(['select', 'select']);
    });

    it("does not touch a line missing from the user's cart", async () => {
      const { calls, service } = setup([], []);

      await expect(
        service.replaceProduct('u1', 'c1', 'p2'),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(calls).toEqual(['select', 'select']);
    });
  });
});

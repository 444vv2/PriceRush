import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PriceAlertsResolver } from './price-alerts.resolver';
import { PriceAlertsService } from './price-alerts.service';

describe('PriceAlertsService', () => {
  const setup = (product: object | null = { id: 'p1' }) => {
    const db = { insert: jest.fn() };
    const products = { findOne: jest.fn().mockResolvedValue(product) };
    return {
      db,
      service: new PriceAlertsService(
        db as never,
        products as never,
        {} as never,
        {} as never,
      ),
    };
  };

  it.each(['0', '-5', 'abc', '1e3', '10.999', ''])(
    'refuses the target price %p',
    async (price) => {
      const { db, service } = setup();
      await expect(
        service.save('u1', 'p1', price, false),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(db.insert).not.toHaveBeenCalled();
    },
  );

  it('refuses an alert that could never fire', async () => {
    const { service } = setup();
    await expect(service.save('u1', 'p1', null, false)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('refuses an unknown product', async () => {
    const { service } = setup(null);
    await expect(service.save('u1', 'p1', null, true)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('PriceAlertsService saving an alert', () => {
  const setup = () => {
    const done: string[] = [];
    const db = {
      select: () => ({ from: () => ({ where: () => [] }) }),
      delete: () => ({ where: () => Promise.resolve(done.push('forget')) }),
      insert: () => ({
        values: () => ({
          onConflictDoUpdate: () => ({
            returning: () => {
              done.push('save');
              return Promise.resolve([{ id: 'a1' }]);
            },
          }),
        }),
      }),
    };
    const seen = new Date();
    const offer = { storeId: 's1', price: '29.00', validUntil: null, collectedAt: seen, lastSeenAt: null };
    const kafka = { publishPriceEvents: jest.fn() };
    const service = new PriceAlertsService(
      db as never,
      { findOne: () => Promise.resolve({ id: 'p1' }) } as never,
      { findByProduct: () => Promise.resolve([offer]) } as never,
      kafka as never,
    );
    return { done, kafka, seen, service };
  };

  it('sends current offers to this alert only, with the time they were seen', async () => {
    const { done, kafka, seen, service } = setup();
    await service.save('u1', 'p1', '30', false);
    await new Promise(setImmediate);

    expect(done).toEqual(['forget', 'save']);
    expect(kafka.publishPriceEvents).toHaveBeenCalledWith([
      expect.objectContaining({ alertId: 'a1', seenAt: seen.toISOString() }),
    ]);
  });

  it('does not wait for Kafka', async () => {
    const { kafka, service } = setup();
    kafka.publishPriceEvents.mockReturnValue(new Promise(() => {}));
    expect(await service.save('u1', 'p1', '30', false)).toMatchObject({ id: 'a1' });
  });
});

describe('PriceAlertsResolver', () => {
  it.each([
    [undefined, undefined, null, true],
    ['40', undefined, '40', false],
    ['40', true, '40', true],
  ])(
    'target %p with notifyOnAnyDrop %p',
    (target, anyDrop, savedTarget, savedAnyDrop) => {
      const service = { save: jest.fn() };
      const resolver = new PriceAlertsResolver(service as never);
      void resolver.createPriceAlert({ userId: 'u1' }, 'p1', target, anyDrop);
      expect(service.save).toHaveBeenCalledWith(
        'u1',
        'p1',
        savedTarget,
        savedAnyDrop,
      );
    },
  );
});

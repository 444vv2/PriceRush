import { NotificationMessageBuilder } from './notifications/notification-message.builder';
import type { SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { ProductNotificationService } from './product-notificate';

const EVENT = {
  productId: 'p1',
  storeId: 's1',
  price: '32.90',
  oldPrice: '45.00',
  changeType: 'dropped' as const,
};

/** An alert row; without a price nothing was sent for it yet. */
const alert = (chatId: string, price: string | null = null) => ({
  alertId: `alert-${chatId}`,
  chatId,
  price,
  lastSeenAt: price === null ? null : new Date(),
});

/** Each select() resolves to the next result, in the order the service asks. */
function setup(...results: object[][]) {
  const wheres: SQL[] = [];
  const select = jest.fn(() => {
    const rows = Promise.resolve(results.shift() ?? []);
    const query = {
      from: () => query,
      innerJoin: () => query,
      leftJoin: () => query,
      where: (condition: SQL) => {
        wheres.push(condition);
        return rows;
      },
    };
    return query;
  });
  const saved: object[] = [];
  const insert = () => ({
    values: (row: object) => {
      saved.push(row);
      return { onConflictDoUpdate: () => Promise.resolve() };
    },
  });
  const bot = {
    sendMessage: jest.fn<Promise<boolean>, string[]>().mockResolvedValue(true),
    sendPhoto: jest.fn<Promise<boolean>, string[]>().mockResolvedValue(true),
  };
  const service = new ProductNotificationService(
    { select, insert } as never,
    bot as never,
    new NotificationMessageBuilder(),
  );
  return { select, wheres, saved, bot, service };
}

describe('ProductNotificationService', () => {
  it('sends nothing and looks nothing up when no alert matches', async () => {
    const { select, bot, service } = setup([]);

    expect(await service.notifyOffer(EVENT)).toEqual({
      successful: 0,
      failed: 0,
    });
    expect(select).toHaveBeenCalledTimes(1);
    expect(bot.sendPhoto).not.toHaveBeenCalled();
    expect(bot.sendMessage).not.toHaveBeenCalled();
  });

  it('sends every recipient a photo card with the product and the store', async () => {
    const { bot, service } = setup(
      [alert('111'), alert('222')],
      [{ name: 'Банани 1кг', imageUrl: 'https://img.test/banana.jpg' }],
      [{ name: 'Рукавичка' }],
    );

    expect(await service.notifyOffer(EVENT)).toEqual({
      successful: 2,
      failed: 0,
    });
    expect(bot.sendPhoto.mock.calls.map(([chatId]) => chatId)).toEqual([
      '111',
      '222',
    ]);
    const [, imageUrl, html] = bot.sendPhoto.mock.calls[0];
    expect(imageUrl).toBe('https://img.test/banana.jpg');
    expect(html).toContain('Банани 1кг');
    expect(html).toContain('Рукавичка');
    expect(html).toContain('32.90 грн');
    expect(bot.sendMessage).not.toHaveBeenCalled();
  });

  it('falls back to text when the photo fails, and counts failures', async () => {
    const { bot, service } = setup(
      [alert('111'), alert('222')],
      [{ name: 'Сир', imageUrl: 'https://img.test/broken.jpg' }],
      [{ name: 'АТБ' }],
    );
    bot.sendPhoto.mockResolvedValue(false);
    bot.sendMessage.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

    expect(await service.notifyOffer(EVENT)).toEqual({
      successful: 1,
      failed: 1,
    });
    expect(bot.sendMessage).toHaveBeenCalledTimes(2);
  });

  it('remembers what was sent, but not what failed', async () => {
    const { saved, bot, service } = setup(
      [alert('111'), alert('222')],
      [{ name: 'Сир' }],
      [{ name: 'АТБ' }],
    );
    bot.sendMessage.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

    await service.notifyOffer(EVENT);
    expect(saved).toEqual([
      expect.objectContaining({ alertId: 'alert-111', price: '32.90' }),
    ]);
  });

  it('treats a lower price from several pieces as the offer', async () => {
    const { saved, bot, service } = setup(
      [alert('111')],
      [{ name: 'Коктейль' }],
      [{ name: 'Сільпо' }],
    );

    await service.notifyOffer({
      ...EVENT,
      price: '90.99',
      oldPrice: undefined,
      bulkPrice: '71.90',
      bulkMinQuantity: 2,
    });
    const [, html] = bot.sendMessage.mock.calls[0];
    expect(html).toContain('Ціна від 2 шт');
    expect(html).toContain('Знижка на ваш товар');
    expect(saved).toEqual([expect.objectContaining({ price: '71.90' })]);
  });

  it('stays silent about a promo that ended before the event was read', async () => {
    const { select, bot, service } = setup(
      [alert('111')],
      [{ name: 'Сир' }],
      [{ name: 'АТБ' }],
    );

    await service.notifyOffer({ ...EVENT, validUntil: '2020-01-01' });
    expect(select).not.toHaveBeenCalled();
    expect(bot.sendMessage).not.toHaveBeenCalled();
  });

  it('stays silent about a price collected days ago, unless one alert asks', async () => {
    const seenAt = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString();
    const { select, bot, service } = setup(
      [alert('111')],
      [{ name: 'Сир' }],
      [{ name: 'Сільпо' }],
    );

    await service.notifyOffer({ ...EVENT, seenAt });
    expect(select).not.toHaveBeenCalled();

    await service.notifyOffer({ ...EVENT, seenAt, alertId: 'alert-111' });
    expect(bot.sendMessage).toHaveBeenCalledTimes(1);
  });

  it('drops an undated offer for one alert once it is a week old', async () => {
    const seenAt = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();
    const { select, service } = setup([alert('111')]);
    await service.notifyOffer({
      ...EVENT,
      validUntil: undefined,
      seenAt,
      alertId: 'alert-111',
    });
    expect(select).not.toHaveBeenCalled();
  });

  it('asks for the one alert the event is meant for', async () => {
    const { wheres, service } = setup([]);
    await service.notifyOffer({ ...EVENT, alertId: 'alert-111' });
    expect(new PgDialect().sqlToQuery(wheres[0]).params).toContain('alert-111');
  });

  it('stays silent about an offer already sent, keeping the lowest price', async () => {
    const { saved, bot, service } = setup([alert('111', '30.00')]);

    await service.notifyOffer(EVENT);
    expect(bot.sendPhoto).not.toHaveBeenCalled();
    expect(bot.sendMessage).not.toHaveBeenCalled();
    expect(saved).toEqual([expect.objectContaining({ price: '30.00' })]);
  });
});

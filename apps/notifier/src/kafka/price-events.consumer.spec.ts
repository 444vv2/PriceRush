import { PriceEventsConsumer } from './price-events.consumer';

describe('PriceEventsConsumer', () => {
  const setup = () => {
    const notifyPriceDrop = jest.fn().mockResolvedValue(undefined);
    const consumer = new PriceEventsConsumer({ notifyPriceDrop } as never);
    const send = (event: unknown) =>
      consumer.handle(Buffer.from(JSON.stringify(event)));
    return { consumer, notifyPriceDrop, send };
  };

  it('notifies about drops only', async () => {
    const { notifyPriceDrop, send } = setup();
    const drop = {
      productId: 'p',
      storeId: 's',
      price: '10',
      changeType: 'dropped',
    };

    await send({ ...drop, changeType: 'updated' });
    await send({ ...drop, changeType: 'restored' });
    expect(notifyPriceDrop).not.toHaveBeenCalled();

    await send(drop);
    expect(notifyPriceDrop).toHaveBeenCalledWith(drop);
  });

  it('skips a malformed message instead of blocking the topic', async () => {
    const { consumer, notifyPriceDrop } = setup();
    await expect(consumer.handle(Buffer.from('{'))).resolves.toBeUndefined();
    expect(notifyPriceDrop).not.toHaveBeenCalled();
  });

  it('lets a database error through so the event is redelivered', async () => {
    const { notifyPriceDrop, send } = setup();
    notifyPriceDrop.mockRejectedValue(new Error('db down'));
    await expect(send({ changeType: 'dropped' })).rejects.toThrow('db down');
  });
});

import { PriceEventsConsumer } from './price-events.consumer';

describe('PriceEventsConsumer', () => {
  const setup = () => {
    const notifyOffer = jest.fn().mockResolvedValue(undefined);
    const consumer = new PriceEventsConsumer({ notifyOffer } as never);
    const send = (event: unknown) =>
      consumer.handle(Buffer.from(JSON.stringify(event)));
    return { consumer, notifyOffer, send };
  };

  it('passes every price on, an unchanged one too', async () => {
    const { notifyOffer, send } = setup();
    const event = {
      productId: 'p',
      storeId: 's',
      price: '10',
      changeType: 'unchanged',
    };
    await send(event);
    expect(notifyOffer).toHaveBeenCalledWith(event);
  });

  it('skips a malformed message instead of blocking the topic', async () => {
    const { consumer, notifyOffer } = setup();
    await expect(consumer.handle(Buffer.from('{'))).resolves.toBeUndefined();
    expect(notifyOffer).not.toHaveBeenCalled();
  });

  it('lets a database error through so the event is redelivered', async () => {
    const { notifyOffer, send } = setup();
    notifyOffer.mockRejectedValue(new Error('db down'));
    await expect(send({ price: '10' })).rejects.toThrow('db down');
  });
});

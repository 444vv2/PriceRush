import { BadRequestException } from '@nestjs/common';
import { CartService } from './cart.service';

describe('CartService', () => {
  it.each([0, -2])('refuses to add %p items', async (quantity) => {
    const db = { select: jest.fn(), insert: jest.fn(), update: jest.fn() };
    const service = new CartService(db as never);

    await expect(service.addItem('u1', 'p1', quantity)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.updateQuantity('u1', 'c1', quantity)).rejects.toBeInstanceOf(BadRequestException);
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });
});

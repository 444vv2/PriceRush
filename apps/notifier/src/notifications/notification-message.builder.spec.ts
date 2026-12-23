import {
  NotificationMessageBuilder,
  escapeHtml,
  calculateDiscountPercent,
  formatPrice,
} from './notification-message.builder';

describe('NotificationMessageBuilder', () => {
  let builder: NotificationMessageBuilder;

  beforeEach(() => {
    builder = new NotificationMessageBuilder();
  });

  describe('escapeHtml', () => {
    it('should escape HTML special characters properly', () => {
      expect(escapeHtml('Coca-Cola & Pepsi <promo> "500ml"')).toBe(
        'Coca-Cola &amp; Pepsi &lt;promo&gt; &quot;500ml&quot;',
      );
    });
  });

  describe('calculateDiscountPercent', () => {
    it('should calculate discount percent correctly', () => {
      expect(calculateDiscountPercent(75, 100)).toBe(25);
      expect(calculateDiscountPercent(50, 100)).toBe(50);
      expect(calculateDiscountPercent(89.9, 119.9)).toBe(25);
    });

    it('should return null if new price is greater or equal to old price', () => {
      expect(calculateDiscountPercent(100, 100)).toBeNull();
      expect(calculateDiscountPercent(110, 100)).toBeNull();
    });
  });

  describe('formatPrice', () => {
    it('should format numbers and strings to 2 decimal places', () => {
      expect(formatPrice(12.5)).toBe('12.50');
      expect(formatPrice('45')).toBe('45.00');
      expect(formatPrice('99.99')).toBe('99.99');
    });
  });

  describe('buildDiscount', () => {
    it('should build a formatted HTML discount message with all fields', () => {
      const message = builder.buildDiscount({
        productName: 'Молоко "Яготинське" 2.6% 900г',
        storeName: 'Сільпо',
        newPrice: '38.50',
        oldPrice: '48.90',
        discountPercent: '21',
        detectedAt: '2026-09-09T18:00:00.000Z',
        validUntil: '2026-09-16',
        sourceUrl: 'https://silpo.ua/product/12345',
      });

      expect(message).toContain('🔥 <b>Знижка на ваш товар!</b>');
      expect(message).toContain(
        '🛒 <b>Товар:</b> Молоко &quot;Яготинське&quot; 2.6% 900г',
      );
      expect(message).toContain('🏬 <b>Мережа:</b> Сільпо');
      expect(message).toContain(
        '<s>48.90 грн</s> ➔ <b>🔥 38.50 грн</b> <b>(-21%)</b>',
      );
      expect(message).toContain('⏱ <b>Зафіксовано:</b>');
      expect(message).toContain('⏳ <b>Акція діє до:</b> 16.09.2026');
      expect(message).toContain('href="https://silpo.ua/product/12345"');
    });

    it('should auto-calculate discount percent if not provided explicitly', () => {
      const message = builder.buildDiscount({
        productName: 'Шоколад Roshen',
        storeName: 'АТБ',
        newPrice: 30,
        oldPrice: 40,
      });

      expect(message).toContain('<b>(-25%)</b>');
      expect(message).not.toContain('Акція діє до');
    });

    it('states the quantity a bulk price takes and the price of one piece', () => {
      const message = builder.buildDiscount({
        productName: 'Коктейль',
        storeName: 'Сільпо',
        newPrice: '71.90',
        oldPrice: '90.99',
        bulk: { minQuantity: 2, singlePrice: '90.99' },
      });

      expect(message).toContain(
        '💰 <b>Ціна від 2 шт:</b> <b>🔥 71.90 грн</b> <b>(-21%)</b>\nЗа 1 шт: 90.99 грн',
      );
      expect(message).not.toContain('<s>');
    });

    it('should format correctly when oldPrice is omitted', () => {
      const message = builder.buildDiscount({
        productName: 'Хлібці зернові',
        storeName: 'Рукавичка',
        newPrice: '25.00',
      });

      expect(message).toContain('💰 <b>Ціна:</b> <b>🔥 25.00 грн</b>');
      expect(message).not.toContain('<s>');
    });
  });
});

import { normalizeProduct } from './normalize-product';
import { extractBrand } from './brand-registry';

jest.mock('./brand-registry');

const mockedExtractBrand = extractBrand as jest.MockedFunction<
  typeof extractBrand
>;

describe('normalizeProduct', () => {
  beforeEach(() => {
    mockedExtractBrand.mockReset();
  });

  describe('weight extraction', () => {
    it('extracts grams', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Печиво Марія 160 г');
      expect(result.weightGrams).toBe(160);
    });

    it('reads "гр" as grams', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Вареники 400 гр Своя Лінія');
      expect(result.weightGrams).toBe(400);
    });

    it('extracts kilograms and converts to grams', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Сир твердий 1 кг');
      expect(result.weightGrams).toBe(1000);
    });

    it('extracts liters and converts using the same 1000 scale', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Пиво 0,9 л Чернігівське Біле ПЕТ');
      expect(result.weightGrams).toBe(900);
    });

    it('extracts milliliters', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Соус 150 мл');
      expect(result.weightGrams).toBe(150);
    });

    it('handles decimal comma', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Молоко 2,5 л');
      expect(result.weightGrams).toBe(2500);
    });

    it('handles decimal dot', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Молоко 2.5 л');
      expect(result.weightGrams).toBe(2500);
    });

    it('handles weight without a space before unit', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Сік 0.5л');
      expect(result.weightGrams).toBe(500);
    });

    it('returns null when no weight is present', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Яйця курячі С1, 10шт');
      expect(result.weightGrams).toBeNull();
    });

    it('picks only the first weight when multiple are present in description', async () => {
      // edge case знайдений на реальних даних Близенько - набір з кількома вагами в одному описі
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct(
        'Печиво',
        'ТМ "ЯРИЧ", Марія, класична, 160 г, з кальцієм, оригінальна, цільнозернова, 155 г, кокос, 150 г',
      );
      expect(result.weightGrams).toBe(160);
    });
  });

  describe('brand', () => {
    it('uses whatever extractBrand returns', async () => {
      mockedExtractBrand.mockResolvedValue('ЯРИЧ');
      const result = await normalizeProduct('Печиво', 'ТМ "ЯРИЧ"');
      expect(result.brand).toBe('ЯРИЧ');
      expect(mockedExtractBrand).toHaveBeenCalledWith('Печиво ТМ "ЯРИЧ"');
    });

    it('passes rawName alone to extractBrand when no description given', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      await normalizeProduct('Кока-Кола 0.5л');
      expect(mockedExtractBrand).toHaveBeenCalledWith('Кока-Кола 0.5л');
    });

    it('is null when extractBrand finds nothing', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Невідомий товар');
      expect(result.brand).toBeNull();
    });
  });

  describe('cleanedTitle', () => {
    it('strips promo keywords', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Акція! Кава розчинна Новинка');
      expect(result.cleanedTitle).not.toMatch(/акція/i);
      expect(result.cleanedTitle).not.toMatch(/новинка/i);
    });

    it('lowercases the title', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('МОЛОКО 2.5%');
      expect(result.cleanedTitle).toBe('молоко 2.5%');
    });
  });

  describe('normalizedKey', () => {
    it('combines brand, slugified title, and weight', async () => {
      mockedExtractBrand.mockResolvedValue('Jacobs');
      const result = await normalizeProduct('Кава Jacobs Monarch 190 г');
      expect(result.normalizedKey).toBe('jacobs_кава_jacobs_monarch_190_г_190');
    });

    it('uses "unknown" when brand is null', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Хліб Дарницький 0.5кг');
      expect(result.normalizedKey.startsWith('unknown_')).toBe(true);
    });

    it('uses "noweight" when weight is not found', async () => {
      mockedExtractBrand.mockResolvedValue(null);
      const result = await normalizeProduct('Яйця курячі С1, 10шт');
      expect(result.normalizedKey.endsWith('_noweight')).toBe(true);
    });

    it('is deterministic - same input produces the same key', async () => {
      mockedExtractBrand.mockResolvedValue('Torchin');
      const a = await normalizeProduct('Соус Торчин 350г');
      const b = await normalizeProduct('Соус Торчин 350г');
      expect(a.normalizedKey).toBe(b.normalizedKey);
    });
  });
});

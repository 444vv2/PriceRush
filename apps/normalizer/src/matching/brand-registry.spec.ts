const mockSelect = jest.fn();
const mockFrom = jest.fn();
const mockInsertValues = jest.fn();
const mockOnConflictDoNothing = jest.fn();

jest.mock('../db', () => ({
  db: {
    select: (...args: unknown[]) => mockSelect(...args),
    insert: () => ({
      values: (...args: unknown[]) => {
        mockInsertValues(...args);
        return { onConflictDoNothing: mockOnConflictDoNothing };
      },
    }),
  },
}));

describe('extractBrand', () => {
  beforeEach(() => {
    jest.resetModules();
    mockSelect.mockReset();
    mockFrom.mockReset();
    mockInsertValues.mockReset();
    mockOnConflictDoNothing.mockReset().mockResolvedValue(undefined);
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockResolvedValue([]);
  });

  it('extracts a brand from a straight-quote ТМ marker and registers it', async () => {
    const { extractBrand } = require('./brand-registry');
    const brand = await extractBrand('ТМ "ЯРИЧ", Марія, класична');

    expect(brand).toBe('ЯРИЧ');
    expect(mockInsertValues).toHaveBeenCalledWith({ name: 'ЯРИЧ' });
  });

  it('extracts a brand from typographic quotes', async () => {
    const { extractBrand } = require('./brand-registry');
    const brand = await extractBrand('ТМ "ЯРИЧ", Марія, класична, 160 г, з кальцієм');

    expect(brand).toBe('ЯРИЧ');
  });

  it('extracts a brand from guillemets («»)', async () => {
    const { extractBrand } = require('./brand-registry');
    const brand = await extractBrand('ТМ «Торчин»');

    expect(brand).toBe('Торчин');
  });

  it('falls back to known brands cache when there is no ТМ marker', async () => {
    mockFrom.mockResolvedValue([{ name: 'Jacobs' }, { name: 'Торчин' }]);
    const { extractBrand } = require('./brand-registry');

    const brand = await extractBrand('Кава Jacobs Monarch розчинна 190г');
    expect(brand).toBe('Jacobs');
  });

  it('fallback match is case-insensitive', async () => {
    mockFrom.mockResolvedValue([{ name: 'Jacobs' }]);
    const { extractBrand } = require('./brand-registry');

    const brand = await extractBrand('кава jacobs monarch');
    expect(brand).toBe('Jacobs');
  });

  it('returns null when no marker and no known brand matches', async () => {
    mockFrom.mockResolvedValue([{ name: 'Jacobs' }]);
    const { extractBrand } = require('./brand-registry');

    const brand = await extractBrand('Невідомий товар без бренду');
    expect(brand).toBeNull();
  });

  it('does not re-query the db on a second call within the cache TTL', async () => {
    mockFrom.mockResolvedValue([{ name: 'Jacobs' }]);
    const { extractBrand } = require('./brand-registry');

    await extractBrand('Товар без марки Jacobs');
    await extractBrand('Ще один товар Jacobs');

    expect(mockFrom).toHaveBeenCalledTimes(1); // друге звернення - з кешу
  });
});

describe('findKnownBrand', () => {
  const { findKnownBrand } = jest.requireActual('./brand-registry');

  it('matches whole words only', () => {
    expect(findKnownBrand('Окунь морожений 1кг', ['Ок'])).toBeNull();
    expect(findKnownBrand('Сир Ок Класичний', ['Ок'])).toBe('Ок');
  });

  it('prefers the longest brand', () => {
    expect(
      findKnownBrand('Віскі Johnnie Walker Black Label 0,7л', ['Johnnie', 'Johnnie Walker']),
    ).toBe('Johnnie Walker');
  });

  it('takes the first brand when two match with the same number of words', () => {
    expect(findKnownBrand('Конструктор LEGO Friends Будинок 42666', ['Friends', 'LEGO'])).toBe('LEGO');
  });

  it('treats all apostrophe variants as the same', () => {
    expect(findKnownBrand("Віскі Dewar's White Label 40% 1л", ['Dewar`s'])).toBe('Dewar`s');
  });

  it('ignores trademark signs and case', () => {
    expect(findKnownBrand('Шоколад чорний СВІТОЧ® Авторський 85г', ['Світоч'])).toBe('Світоч');
  });
});


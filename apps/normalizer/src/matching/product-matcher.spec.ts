const mockSelect = jest.fn();
const mockUpdate = jest.fn();
const mockInsert = jest.fn();

jest.mock('../db', () => ({
  db: {
    select: (...args: unknown[]) => mockSelect(...args),
    update: (...args: unknown[]) => mockUpdate(...args),
    insert: (...args: unknown[]) => mockInsert(...args),
  },
}));

jest.mock('./product-alias', () => ({
  findProductIdByAlias: jest.fn(),
  ensureAlias: jest.fn(),
}));

jest.mock('./normalize-product', () => ({
  normalizeProduct: jest.fn(),
}));

import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';
import { findMatchingProductId, upsertProduct } from './product-matcher';
import { findProductIdByAlias, ensureAlias } from './product-alias';
import { normalizeProduct } from './normalize-product';
import type { RawPriceMessage } from '@pricerush/shared-types';
import type { NormalizedProduct } from './normalize-product';

const mockedFindByAlias = findProductIdByAlias as jest.MockedFunction<
  typeof findProductIdByAlias
>;
const mockedEnsureAlias = ensureAlias as jest.MockedFunction<
  typeof ensureAlias
>;
const mockedNormalize = normalizeProduct as jest.MockedFunction<
  typeof normalizeProduct
>;

function makeChain(resolvedRows: unknown[]) {
  const chain: any = {
    from: jest.fn(() => chain),
    where: jest.fn(() => chain),
    orderBy: jest.fn(() => chain),
    limit: jest.fn(() => chain),
    then: (resolve: (rows: unknown[]) => void) => resolve(resolvedRows),
  };
  return chain;
}

const baseMsg: RawPriceMessage = {
  storeChain: 'ATB',
  rawName: 'Соус Торчин 350г',
  price: '34.90',
  scrapedAt: new Date().toISOString(),
};

const baseNormalized: NormalizedProduct = {
  weightGrams: 350,
  brand: 'Торчин',
  cleanedTitle: 'соус торчин 350г',
  normalizedKey: 'торчин_соус_торчин_350г_350',
};

describe('findMatchingProductId (cascade order)', () => {
  beforeEach(() => {
    mockSelect.mockReset();
    mockedFindByAlias.mockReset();
  });

  it('returns alias match immediately without querying anything else', async () => {
    mockedFindByAlias.mockResolvedValue('alias-id');

    const result = await findMatchingProductId(baseMsg, baseNormalized);

    expect(result).toBe('alias-id');
    expect(mockSelect).not.toHaveBeenCalled();
  });

  it('trusts the barcode over an alias of another product', async () => {
    mockedFindByAlias.mockResolvedValue('alias-id');
    const barcodeChain = makeChain([{ id: 'barcode-id' }]);
    mockSelect.mockReturnValueOnce(barcodeChain);

    const result = await findMatchingProductId(
      { ...baseMsg, barcode: '5449000000996' },
      baseNormalized,
    );

    expect(result).toBe('barcode-id');
    expect(mockSelect).toHaveBeenCalledTimes(1);
  });

  it('does not give an item with an unknown barcode to a product with another one', async () => {
    mockedFindByAlias.mockResolvedValue('alias-id');
    const keyChain = makeChain([]);
    mockSelect
      .mockReturnValueOnce(makeChain([])) // barcode
      .mockReturnValueOnce(makeChain([{ id: 'alias-id' }])) // the alias product has a barcode
      .mockReturnValueOnce(keyChain)
      .mockReturnValueOnce(makeChain([])); // fuzzy

    const result = await findMatchingProductId(
      { ...baseMsg, barcode: '5449000000996' },
      baseNormalized,
    );

    expect(result).toBeNull();
    const [[keyCondition]] = keyChain.where.mock.calls as [[SQL]];
    expect(new PgDialect().sqlToQuery(keyCondition).sql).toContain('"barcode" is null');
  });

  it('keeps the alias when its product has no barcode yet', async () => {
    mockedFindByAlias.mockResolvedValue('alias-id');
    mockSelect.mockReturnValue(makeChain([]));

    const result = await findMatchingProductId(
      { ...baseMsg, barcode: '5449000000996' },
      baseNormalized,
    );

    expect(result).toBe('alias-id');
  });

  it('falls through to normalizedKey when no alias/barcode', async () => {
    mockedFindByAlias.mockResolvedValue(null);
    const keyChain = makeChain([{ id: 'key-id' }]);
    mockSelect.mockReturnValueOnce(keyChain);

    const result = await findMatchingProductId(baseMsg, baseNormalized);

    expect(result).toBe('key-id');
  });

  it('falls through to fuzzy match as the last resort', async () => {
    mockedFindByAlias.mockResolvedValue(null);
    const keyChain = makeChain([]); // normalizedKey не знайдено
    const fuzzyChain = makeChain([
      { id: 'fuzzy-id', canonicalName: 'Соус Торчин 350г' },
    ]);
    mockSelect.mockReturnValueOnce(keyChain).mockReturnValueOnce(fuzzyChain);

    const result = await findMatchingProductId(baseMsg, baseNormalized);

    expect(result).toBe('fuzzy-id');
  });

  it('skips fuzzy candidates whose title names a different variant', async () => {
    mockedFindByAlias.mockResolvedValue(null);
    const keyChain = makeChain([]);
    const fuzzyChain = makeChain([
      { id: 'other-variant', canonicalName: 'Соус Торчин Часниковий 350г' },
      { id: 'same-item', canonicalName: 'Соус Торчин 350 г' },
    ]);
    mockSelect.mockReturnValueOnce(keyChain).mockReturnValueOnce(fuzzyChain);

    const result = await findMatchingProductId(
      { ...baseMsg, rawName: 'Соус Торчин Лагідний 350г' },
      { ...baseNormalized, cleanedTitle: 'соус торчин лагідний 350г' },
    );

    expect(result).toBe('same-item');
  });

  it('returns null when nothing matches at any cascade level', async () => {
    mockedFindByAlias.mockResolvedValue(null);
    const emptyChain = makeChain([]);
    mockSelect.mockReturnValue(emptyChain);

    const result = await findMatchingProductId(baseMsg, baseNormalized);

    expect(result).toBeNull();
  });
});

describe('upsertProduct', () => {
  beforeEach(() => {
    mockSelect.mockReset();
    mockUpdate.mockReset();
    mockInsert.mockReset();
    mockedFindByAlias.mockReset();
    mockedEnsureAlias.mockReset();
    mockedNormalize.mockReset().mockResolvedValue(baseNormalized);
  });

  it('updates metadata and ensures alias when a match already exists', async () => {
    mockedFindByAlias.mockResolvedValue('existing-id');
    const setMock = jest
      .fn()
      .mockReturnValue({ where: jest.fn().mockResolvedValue(undefined) });
    mockUpdate.mockReturnValue({ set: setMock });

    const result = await upsertProduct({ ...baseMsg, category: 'Соуси' });

    expect(result).toEqual({ productId: 'existing-id', wasCreated: false });
    expect(setMock).toHaveBeenCalledWith(
      expect.objectContaining({ category: expect.anything(), brand: expect.anything() }),
    );
    expect(mockedEnsureAlias).toHaveBeenCalledWith(
      'existing-id',
      baseMsg.rawName,
      baseMsg.storeChain,
    );
  });

  /** What upsertProduct writes to an existing product, with SQL as text. */
  async function writtenFor(
    msg: Partial<RawPriceMessage>,
    productWithoutBarcode: { canonicalName: string }[] = [],
  ) {
    mockedFindByAlias.mockResolvedValue('existing-id');
    mockSelect
      .mockReturnValueOnce(makeChain([])) // barcode
      .mockReturnValueOnce(makeChain([])) // the alias product has no barcode
      .mockReturnValue(makeChain(productWithoutBarcode));
    mockInsert.mockReturnValue({
      values: () => ({ onConflictDoNothing: () => Promise.resolve() }),
    });
    const setMock = jest
      .fn()
      .mockReturnValue({ where: jest.fn().mockResolvedValue(undefined) });
    mockUpdate.mockReturnValue({ set: setMock });
    await upsertProduct({ ...baseMsg, ...msg });

    const written = setMock.mock.calls[0][0] as Record<string, string | SQL>;
    return Object.fromEntries(
      Object.entries(written).map(([key, value]) => [
        key,
        typeof value === 'string' ? value : new PgDialect().sqlToQuery(value).sql,
      ]),
    );
  }

  it("writes the zakaz.ua category, type and trademark as they are", async () => {
    expect(
      await writtenFor({ category: 'sauces-novus', brand: 'Торчин' }),
    ).toEqual({ category: 'sauces-novus', type: 'grocery', brand: 'Торчин' });
  });

  it('lets a guess from another chain only fill what zakaz.ua left empty', async () => {
    const written = await writtenFor({ category: 'sale_tovari' });
    expect(written.category).toMatch(/^case when "products"."category" ~ /);
    expect(written.brand).toMatch(/^case when "products"."category" ~ /);
    expect(written.type).toMatch(/^case when "products"."category" ~ /);
  });

  it('keeps a stated trademark when a zakaz.ua chain sends none', async () => {
    const written = await writtenFor({ category: 'sauces-metro' });
    expect(written.brand).toMatch(/^case when "products"."category" ~ /);
  });

  it('adds a barcode to a product that has none', async () => {
    const written = await writtenFor({ barcode: '5449000000996' }, [
      { canonicalName: 'Соус Торчин 350 г' },
    ]);
    expect(written.barcode).toMatch(/^coalesce\("products"."barcode", /);
  });

  it('does not give a barcode to another item an old alias leads to', async () => {
    const written = await writtenFor({ barcode: '5449000000996' }, [
      { canonicalName: 'Кетчуп Чумак 500г' },
    ]);
    expect(written).not.toHaveProperty('barcode');
  });

  it('creates a new product when nothing matches', async () => {
    mockedFindByAlias.mockResolvedValue(null);
    const emptyChain = makeChain([]);
    mockSelect.mockReturnValue(emptyChain);

    const returningMock = jest.fn().mockResolvedValue([{ id: 'new-id' }]);
    mockInsert.mockReturnValue({
      values: jest.fn().mockReturnValue({ returning: returningMock }),
    });

    const result = await upsertProduct(baseMsg);

    expect(result).toEqual({ productId: 'new-id', wasCreated: true });
    expect(mockedEnsureAlias).toHaveBeenCalledWith(
      'new-id',
      baseMsg.rawName,
      baseMsg.storeChain,
    );
  });

  it('does not call update when no metadata fields are present', async () => {
    mockedFindByAlias.mockResolvedValue('existing-id');
    mockedNormalize.mockResolvedValue({ ...baseNormalized, brand: null });

    await upsertProduct({
      storeChain: 'ATB',
      rawName: 'X',
      price: '1.00',
      scrapedAt: new Date().toISOString(),
    });

    expect(mockUpdate).not.toHaveBeenCalled();
  });
});

import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@pricerush/shared-types';
import { stores, products, prices } from '@pricerush/shared-types';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

// Один запис на мережу - ціни всередині мережі однакові по всіх філіях,
// тож "store" тут по суті репрезентує МЕРЕЖУ, а не конкретну адресу.
const lvivStores: (typeof stores.$inferInsert)[] = [
  {
    name: 'Сільпо',
    chain: 'SILPO',
    city: 'Львів',
    address: null,
    retailerId: 'silpo',
  },
  {
    name: 'АТБ',
    chain: 'ATB',
    city: 'Львів',
    address: null,
    retailerId: 'atb',
  },
  {
    name: 'Ашан',
    chain: 'AUCHAN',
    city: 'Львів',
    address: null,
    retailerId: 'zakaz',
  },
  {
    name: 'Metro',
    chain: 'METRO',
    city: 'Львів',
    address: null,
    retailerId: 'zakaz',
  },
  {
    name: 'Novus',
    chain: 'NOVUS',
    city: 'Львів',
    address: null,
    retailerId: 'zakaz',
  },
  {
    name: 'Рукавичка',
    chain: 'RUKAVYCHKA',
    city: 'Львів',
    address: null,
    retailerId: 'rukavychka',
  },
  {
    name: 'Близенько',
    chain: 'BLYZENKO',
    city: 'Львів',
    address: null,
    retailerId: 'blyzenko',
  },
];

const lvivProducts = {
  cola: {
    canonicalName: 'Кока-Кола 0.5л',
    brand: 'Coca-Cola',
    category: 'Напої',
    barcode: '5449000000996',
  },
  bread: {
    canonicalName: 'Хліб «Дарницький», 0.5кг',
    brand: null,
    category: 'Хлібобулочні вироби',
    barcode: null,
  },
  milk: {
    canonicalName: 'Молоко 2.5%, 1л',
    brand: null,
    category: 'Молочні продукти',
    barcode: null,
  },
  eggs: {
    canonicalName: 'Яйця курячі С1, 10шт',
    brand: null,
    category: 'Яйця',
    barcode: null,
  },
  cheese: {
    canonicalName: 'Сир твердий «Голландський», 1кг',
    brand: null,
    category: 'Молочні продукти',
    barcode: null,
  },
} satisfies Record<string, typeof products.$inferInsert>;

type ProductKey = keyof typeof lvivProducts;

interface PriceSeed {
  chain: string;
  product: ProductKey;
  price: string;
  oldPrice?: string;
  isPromo?: boolean;
  cardRestricted?: boolean;
}

const lvivPrices: PriceSeed[] = [
  {
    chain: 'SILPO',
    product: 'cola',
    price: '32.50',
    oldPrice: '38.90',
    isPromo: true,
  },
  { chain: 'SILPO', product: 'bread', price: '24.90' },
  {
    chain: 'SILPO',
    product: 'milk',
    price: '42.00',
    oldPrice: '46.50',
    isPromo: true,
    cardRestricted: true,
  },
  { chain: 'SILPO', product: 'eggs', price: '68.90' },
  { chain: 'SILPO', product: 'cheese', price: '289.90' },

  {
    chain: 'ATB',
    product: 'cola',
    price: '29.90',
    oldPrice: '34.90',
    isPromo: true,
  },
  { chain: 'ATB', product: 'bread', price: '21.90' },
  { chain: 'ATB', product: 'milk', price: '39.90' },
  { chain: 'ATB', product: 'eggs', price: '62.90' },
  {
    chain: 'ATB',
    product: 'cheese',
    price: '279.90',
    oldPrice: '319.90',
    isPromo: true,
  },

  {
    chain: 'AUCHAN',
    product: 'cola',
    price: '28.90',
    oldPrice: '33.90',
    isPromo: true,
    cardRestricted: true,
  },
  { chain: 'AUCHAN', product: 'milk', price: '38.90' },
  { chain: 'AUCHAN', product: 'eggs', price: '59.90' },

  { chain: 'METRO', product: 'bread', price: '23.90' },
  { chain: 'METRO', product: 'eggs', price: '64.90' },
  { chain: 'METRO', product: 'cheese', price: '269.90' },

  { chain: 'NOVUS', product: 'cola', price: '33.90' },
  { chain: 'NOVUS', product: 'milk', price: '41.90' },
  { chain: 'NOVUS', product: 'cheese', price: '294.90' },

  { chain: 'RUKAVYCHKA', product: 'cola', price: '31.90' },
  { chain: 'RUKAVYCHKA', product: 'bread', price: '23.50' },
  { chain: 'RUKAVYCHKA', product: 'eggs', price: '66.90' },
];

function discountPercentOf(
  price: string,
  oldPrice?: string,
): string | undefined {
  if (!oldPrice) return undefined;
  const pct = (1 - Number(price) / Number(oldPrice)) * 100;
  return pct.toFixed(1);
}

async function main() {
  // Only adds what is missing, never deletes: the database may already hold
  // collected prices. One transaction, so a failed insert leaves nothing behind.
  await db.transaction(async (tx) => {
    console.log(`Сідинг ${lvivStores.length} мереж...`);
    await tx.insert(stores).values(lvivStores).onConflictDoNothing({ target: stores.chain });

    const [existingProduct] = await tx.select({ id: products.id }).from(products).limit(1);
    if (existingProduct) {
      console.log('Товари вже є в базі - демо-товари й ціни пропущено.');
      return;
    }

    const allStores = await tx.select().from(stores);
    const storeIdByChain = new Map(allStores.map((s) => [s.chain, s.id]));

    console.log(`Сідинг ${Object.keys(lvivProducts).length} товарів...`);
    const productKeys = Object.keys(lvivProducts) as ProductKey[];
    const insertedProducts = await tx
      .insert(products)
      .values(productKeys.map((key) => lvivProducts[key]))
      .returning({ id: products.id, canonicalName: products.canonicalName });
    // RETURNING order is not guaranteed to follow VALUES, so match by name.
    const idByName = new Map(insertedProducts.map((p) => [p.canonicalName, p.id]));
    const productIdByKey = new Map(
      productKeys.map((key) => [key, idByName.get(lvivProducts[key].canonicalName)!]),
    );

    console.log(`Сідинг ${lvivPrices.length} цін...`);
    const priceRows = lvivPrices.map((p) => ({
      storeId: storeIdByChain.get(p.chain)!,
      productId: productIdByKey.get(p.product)!,
      price: p.price,
      oldPrice: p.oldPrice,
      discountPercent: discountPercentOf(p.price, p.oldPrice),
      isPromo: p.isPromo ?? false,
      cardRestricted: p.cardRestricted ?? false,
    }));
    await tx.insert(prices).values(priceRows);
  });

  console.log('Готово.');
}

main()
  .catch((err) => {
    console.error('Seed впав:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });

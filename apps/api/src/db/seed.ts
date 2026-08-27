import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@pricerush/shared-types';
import { stores, products, prices } from '@pricerush/shared-types';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

const lvivStores: (typeof stores.$inferInsert)[] = [
  {
    name: 'Сільпо на Личаківській',
    chain: 'SILPO',
    city: 'Львів',
    address: 'вул. Личаківська, 27',
    externalStoreId: 'silpo-lychakivska-27',
    retailerId: 'silpo', // ще не реалізований адаптер
  },
  {
    name: 'Сільпо на Зеленій',
    chain: 'SILPO',
    city: 'Львів',
    address: 'вул. Зелена, 88',
    externalStoreId: 'silpo-zelena-88',
    retailerId: 'silpo',
  },
  {
    name: 'АТБ на Городоцькій',
    chain: 'ATB',
    city: 'Львів',
    address: 'вул. Городоцька, 172',
    externalStoreId: 'atb-gorodotska-172',
    retailerId: 'atb', // ще не реалізований адаптер
  },
  {
    name: 'АТБ на Стрийській',
    chain: 'ATB',
    city: 'Львів',
    address: 'вул. Стрийська, 45',
    externalStoreId: 'atb-stryiska-45',
    retailerId: 'atb',
  },
  {
    name: 'Ашан Львів DRIVE',
    chain: 'AUCHAN',
    city: 'Львів',
    address: 'вул. Стрийська, 30 (Сокільники)',
    externalStoreId: '48246409',
    retailerId: 'zakaz', // реально працює через ZakazAdapter
  },
  {
    name: 'Metro Львів DRIVE',
    chain: 'METRO',
    city: 'Львів',
    address: 'вул. Дж. Вашингтона, 8',
    externalStoreId: '48215637',
    retailerId: 'zakaz',
  },
  {
    name: 'Novus Львів',
    chain: 'NOVUS',
    city: 'Львів',
    address: 'вул. Зелена, 147',
    externalStoreId: '482010201',
    retailerId: 'zakaz',
  },
  {
    name: 'Рукавичка на Кульпарківській',
    chain: 'RUKAVYCHKA',
    city: 'Львів',
    address: 'вул. Кульпарківська, 95',
    externalStoreId: 'rukavychka-kulparkivska-95',
    retailerId: 'rukavychka',
  },
];

// Ключ — умовний "код" товару лише для зв'язку з масивом цін нижче,
// в самій таблиці products такого поля нема.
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
  storeExternalId: string;
  product: ProductKey;
  price: string;
  oldPrice?: string;
  isPromo?: boolean;
  cardRestricted?: boolean;
}

const lvivPrices: PriceSeed[] = [
  {
    storeExternalId: 'silpo-lychakivska-27',
    product: 'cola',
    price: '32.50',
    oldPrice: '38.90',
    isPromo: true,
  },
  { storeExternalId: 'silpo-lychakivska-27', product: 'bread', price: '24.90' },
  {
    storeExternalId: 'silpo-lychakivska-27',
    product: 'milk',
    price: '42.00',
    oldPrice: '46.50',
    isPromo: true,
    cardRestricted: true,
  },
  { storeExternalId: 'silpo-lychakivska-27', product: 'eggs', price: '68.90' },
  {
    storeExternalId: 'silpo-lychakivska-27',
    product: 'cheese',
    price: '289.90',
  },

  { storeExternalId: 'silpo-zelena-88', product: 'cola', price: '34.90' },
  { storeExternalId: 'silpo-zelena-88', product: 'bread', price: '25.50' },
  { storeExternalId: 'silpo-zelena-88', product: 'milk', price: '43.20' },
  { storeExternalId: 'silpo-zelena-88', product: 'eggs', price: '69.90' },

  {
    storeExternalId: 'atb-gorodotska-172',
    product: 'cola',
    price: '29.90',
    oldPrice: '34.90',
    isPromo: true,
  },
  { storeExternalId: 'atb-gorodotska-172', product: 'bread', price: '21.90' },
  { storeExternalId: 'atb-gorodotska-172', product: 'milk', price: '39.90' },
  { storeExternalId: 'atb-gorodotska-172', product: 'eggs', price: '62.90' },
  {
    storeExternalId: 'atb-gorodotska-172',
    product: 'cheese',
    price: '279.90',
    oldPrice: '319.90',
    isPromo: true,
  },

  { storeExternalId: 'atb-stryiska-45', product: 'cola', price: '30.50' },
  { storeExternalId: 'atb-stryiska-45', product: 'bread', price: '22.50' },
  { storeExternalId: 'atb-stryiska-45', product: 'milk', price: '40.50' },

  {
    storeExternalId: '48246409',
    product: 'cola',
    price: '28.90',
    oldPrice: '33.90',
    isPromo: true,
    cardRestricted: true,
  },
  { storeExternalId: '48246409', product: 'milk', price: '38.90' },
  { storeExternalId: '48246409', product: 'eggs', price: '59.90' },

  { storeExternalId: '48215637', product: 'bread', price: '23.90' },
  { storeExternalId: '48215637', product: 'eggs', price: '64.90' },
  { storeExternalId: '48215637', product: 'cheese', price: '269.90' },

  { storeExternalId: '482010201', product: 'cola', price: '33.90' },
  { storeExternalId: '482010201', product: 'milk', price: '41.90' },
  { storeExternalId: '482010201', product: 'cheese', price: '294.90' },

  {
    storeExternalId: 'rukavychka-kulparkivska-95',
    product: 'cola',
    price: '31.90',
  },
  {
    storeExternalId: 'rukavychka-kulparkivska-95',
    product: 'bread',
    price: '23.50',
  },
  {
    storeExternalId: 'rukavychka-kulparkivska-95',
    product: 'eggs',
    price: '66.90',
  },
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
  await db.delete(prices);
  await db.delete(products);
  await db.delete(stores);

  console.log(`Сідинг ${lvivStores.length} магазинів...`);
  const insertedStores = await db.insert(stores).values(lvivStores).returning();
  const storeIdByExternal = new Map(
    insertedStores.map((s) => [s.externalStoreId, s.id]),
  );

  console.log(`Сідинг ${Object.keys(lvivProducts).length} товарів...`);
  const productKeys = Object.keys(lvivProducts) as ProductKey[];
  const productRows = productKeys.map((key) => lvivProducts[key]);
  const insertedProducts = await db
    .insert(products)
    .values(productRows)
    .returning();
  const productIdByKey = new Map(
    productKeys.map((key, i) => [key, insertedProducts[i].id]),
  );

  console.log(`Сідинг ${lvivPrices.length} цін...`);
  const priceRows = lvivPrices.map((p) => ({
    storeId: storeIdByExternal.get(p.storeExternalId)!,
    productId: productIdByKey.get(p.product)!,
    price: p.price,
    oldPrice: p.oldPrice,
    discountPercent: discountPercentOf(p.price, p.oldPrice),
    isPromo: p.isPromo ?? false,
    cardRestricted: p.cardRestricted ?? false,
  }));
  await db.insert(prices).values(priceRows);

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

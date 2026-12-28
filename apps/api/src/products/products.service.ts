import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '@pricerush/shared-types';
import { products } from '@pricerush/shared-types';
import type { ProductType } from '@pricerush/shared-types';

export const productSelect = {
  id: products.id,
  name: products.canonicalName,
  brand: products.brand,
  category: products.category,
  type: products.type,
  imageUrl: products.imageUrl,
  barcode: products.barcode,
};

const MAX_WORDS = 8;

const NON_FOOD_TYPES: ProductType[] = [
  'household',
  'personal_care',
  'pets',
  'toys',
  'clothing',
  'home_holiday',
];

/** % and _ match themselves; any apostrophe matches any other ("м'ясо", "м’ясо"). */
export const likePattern = (text: string) =>
  text.replace(/[\\%_]/g, '\\$&').replace(/['’‘ʼ`´]/g, '_');

/** Words of a query. A lone "-" or "&" is not one: hardly any name would contain it. */
export const searchWords = (query: string) =>
  query
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word))
    .slice(0, MAX_WORDS);

@Injectable()
export class ProductsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  findAll(limit = 50) {
    return this.db.select(productSelect).from(products).limit(limit);
  }

  /**
   * Every word must be in the name, exactly or with a typo. Words are compared
   * one by one: against a whole long name a short query is never similar enough.
   */
  async search(query: string, limit = 20) {
    const words = searchWords(query);
    if (words.length === 0) return [];

    const name = products.canonicalName;
    const wordScores = words.map(
      (word) => sql`strict_word_similarity(${word}, ${name})`,
    );
    return this.db
      .select(productSelect)
      .from(products)
      .where(
        and(
          ...words.map((word) =>
            or(ilike(name, `%${likePattern(word)}%`), sql`${word} <% ${name}`),
          ),
        ),
      )
      .orderBy(
        desc(sql.join(wordScores, sql` + `)),
        desc(ilike(name, `${likePattern(words.join(' '))}%`)),
        // "Олія" is cooking oil before it is hair oil.
        inArray(products.type, NON_FOOD_TYPES),
        sql`length(${name})`,
        products.id,
      )
      .limit(limit);
  }

  async findOne(id: string) {
    const [product] = await this.db
      .select(productSelect)
      .from(products)
      .where(eq(products.id, id));
    return product ?? null;
  }
}

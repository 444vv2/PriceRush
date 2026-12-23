import {
  pgTable,
  text,
  uuid,
  timestamp,
  numeric,
  boolean,
  index,
  unique,
  primaryKey,
  integer,
  date,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  displayName: text("display_name"),
  avatarUrl: text("avatar_url"),
  passwordHash: text("password_hash"),
  telegramChatId: text("telegram_chat_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqProviderAccount: unique().on(t.provider, t.providerAccountId),
  }),
);

export const stores = pgTable("stores", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  chain: text("chain").notNull().unique(),
  city: text("city").notNull().default("Львів"),
  address: text("address"),
  retailerId: text("retailer_id").notNull(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    canonicalName: text("canonical_name").notNull(),
    brand: text("brand"),
    category: text("category"),
    barcode: text("barcode").unique(),
    imageUrl: text("image_url"),
    weightGrams: numeric("weight_grams"),
    normalizedKey: text("normalized_key"),
    /** One of PRODUCT_TYPES, assigned by the normalizer's classifier. */
    type: text("type").notNull().default("other"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    nameTrgmIdx: index("product_name_trgm_idx").using(
      "gin",
      sql`${t.canonicalName} gin_trgm_ops`,
    ),
    normalizedKeyIdx: index("product_normalized_key_idx").on(t.normalizedKey),
    typeIdx: index("product_type_idx").on(t.type),
  }),
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqUserProduct: unique().on(t.userId, t.productId),
  }),
);

export const favorites = pgTable(
  "favorites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    uniqUserProduct: unique().on(t.userId, t.productId),
  }),
);

export const productAliases = pgTable(
  "product_aliases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    rawName: text("raw_name").notNull(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    storeChain: text("store_chain").notNull(),
  },
  (t) => ({
    uniqRawNameChain: unique().on(t.rawName, t.storeChain),
  }),
);

export const prices = pgTable(
  "prices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    storeId: uuid("store_id")
      .notNull()
      .references(() => stores.id),
    price: numeric("price").notNull(),
    oldPrice: numeric("old_price"),
    discountPercent: numeric("discount_percent"),
    /** Price of one piece when at least bulkMinQuantity are bought; `price` is for one. */
    bulkPrice: numeric("bulk_price"),
    bulkMinQuantity: integer("bulk_min_quantity"),
    isPromo: boolean("is_promo").notNull().default(false),
    cardRestricted: boolean("card_restricted").notNull().default(false),
    collectedAt: timestamp("collected_at").defaultNow().notNull(),
    /** When a later collection last saw the same offer; null if none has yet. */
    lastSeenAt: timestamp("last_seen_at"),
    /** Last day the promo price is valid, when the retailer publishes it. */
    validUntil: date("valid_until"),
  },
  (t) => ({
    productStoreTimeIdx: index("price_product_store_time_idx").on(
      t.productId,
      t.storeId,
      t.collectedAt,
    ),
  }),
);

export const priceAlerts = pgTable(
  "price_alerts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    targetPrice: numeric("target_price"),
    notifyOnAnyDrop: boolean("notify_on_any_drop").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    // productId first: the notifier looks alerts up by product.
    uniqProductUser: unique().on(t.productId, t.userId),
  }),
);

/** The offer each alert was last notified about, so it is not sent again. */
export const alertNotifications = pgTable(
  "alert_notifications",
  {
    alertId: uuid("alert_id")
      .notNull()
      .references(() => priceAlerts.id, { onDelete: "cascade" }),
    storeId: uuid("store_id")
      .notNull()
      .references(() => stores.id),
    price: numeric("price").notNull(),
    lastSeenAt: timestamp("last_seen_at").notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.alertId, t.storeId] }),
  }),
);

export const brands = pgTable("brands", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Created by migration 0009; kept for the planned password recovery flow.
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const telegramLinkTokens = pgTable("telegram_link_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

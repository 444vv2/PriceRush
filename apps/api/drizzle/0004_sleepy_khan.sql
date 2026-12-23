ALTER TABLE "products" ADD COLUMN "weight_grams" numeric;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "normalized_key" text;--> statement-breakpoint
CREATE INDEX "product_normalized_key_idx" ON "products" USING btree ("normalized_key");
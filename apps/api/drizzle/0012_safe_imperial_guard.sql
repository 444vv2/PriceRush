ALTER TABLE "products" ADD COLUMN "type" text DEFAULT 'other' NOT NULL;--> statement-breakpoint
CREATE INDEX "product_type_idx" ON "products" USING btree ("type");
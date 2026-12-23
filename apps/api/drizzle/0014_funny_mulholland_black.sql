CREATE TABLE "alert_notifications" (
	"alert_id" uuid NOT NULL,
	"store_id" uuid NOT NULL,
	"price" numeric NOT NULL,
	"last_seen_at" timestamp NOT NULL,
	CONSTRAINT "alert_notifications_alert_id_store_id_pk" PRIMARY KEY("alert_id","store_id")
);
--> statement-breakpoint
ALTER TABLE "alert_notifications" ADD CONSTRAINT "alert_notifications_alert_id_price_alerts_id_fk" FOREIGN KEY ("alert_id") REFERENCES "public"."price_alerts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alert_notifications" ADD CONSTRAINT "alert_notifications_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE no action ON UPDATE no action;
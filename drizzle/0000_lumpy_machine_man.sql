CREATE TABLE "bible_highlights" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"verse_key" text NOT NULL,
	"reference" text NOT NULL,
	"excerpt" text NOT NULL,
	"color" text DEFAULT 'gold' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"bookmarked" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "daily_intentions" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"client_id" text NOT NULL,
	"iso_date" text NOT NULL,
	"title" text NOT NULL,
	"category" text DEFAULT 'Living' NOT NULL,
	"mass_time" text DEFAULT '' NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sacristy_inventory" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"color" text NOT NULL,
	"available" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sacristy_memos" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"iso_date" text NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
CREATE TABLE "vestment_overrides" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"iso_date" text NOT NULL,
	"color" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bible_highlights" ADD CONSTRAINT "bible_highlights_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_intentions" ADD CONSTRAINT "daily_intentions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sacristy_inventory" ADD CONSTRAINT "sacristy_inventory_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sacristy_memos" ADD CONSTRAINT "sacristy_memos_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vestment_overrides" ADD CONSTRAINT "vestment_overrides_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bible_highlights_user_verse_idx" ON "bible_highlights" USING btree ("user_id","verse_key");--> statement-breakpoint
CREATE UNIQUE INDEX "daily_intentions_user_client_idx" ON "daily_intentions" USING btree ("user_id","client_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sacristy_inventory_user_color_idx" ON "sacristy_inventory" USING btree ("user_id","color");--> statement-breakpoint
CREATE UNIQUE INDEX "sacristy_memos_user_date_idx" ON "sacristy_memos" USING btree ("user_id","iso_date");--> statement-breakpoint
CREATE UNIQUE INDEX "vestment_overrides_user_date_idx" ON "vestment_overrides" USING btree ("user_id","iso_date");
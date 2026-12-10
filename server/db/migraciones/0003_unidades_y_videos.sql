ALTER TABLE "presentaciones" ADD COLUMN "unidad" text;--> statement-breakpoint
ALTER TABLE "presentaciones" ADD COLUMN "videos" jsonb DEFAULT '[]'::jsonb NOT NULL;
CREATE TABLE "adjuntos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"materia" text NOT NULL,
	"numero" integer NOT NULL,
	"nombre" text NOT NULL,
	"tipo" text DEFAULT 'application/octet-stream' NOT NULL,
	"tamano" integer NOT NULL,
	"contenido" text NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ponencias" ADD COLUMN "miniatura" text;--> statement-breakpoint
ALTER TABLE "presentaciones" ADD COLUMN "miniatura" text;--> statement-breakpoint
ALTER TABLE "adjuntos" ADD CONSTRAINT "adjuntos_materia_numero_presentaciones_materia_numero_fk" FOREIGN KEY ("materia","numero") REFERENCES "public"."presentaciones"("materia","numero") ON DELETE cascade ON UPDATE no action;
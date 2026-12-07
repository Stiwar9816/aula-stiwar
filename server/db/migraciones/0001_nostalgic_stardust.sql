CREATE TABLE "ponencias" (
	"slug" text PRIMARY KEY NOT NULL,
	"titulo" text NOT NULL,
	"resumen" text DEFAULT '' NOT NULL,
	"evento" text,
	"lugar" text,
	"anio" integer,
	"fecha" date,
	"enlace" text,
	"portada" text,
	"html" text,
	"estado" text DEFAULT 'borrador' NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL
);

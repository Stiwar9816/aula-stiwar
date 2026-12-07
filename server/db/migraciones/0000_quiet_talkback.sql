CREATE TABLE "materias" (
	"slug" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"etiqueta" text,
	"descripcion" text DEFAULT '' NOT NULL,
	"icono" text NOT NULL,
	"color" integer NOT NULL,
	"orden" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "presentaciones" (
	"materia" text NOT NULL,
	"numero" integer NOT NULL,
	"titulo" text NOT NULL,
	"resumen" text DEFAULT '' NOT NULL,
	"fecha" date NOT NULL,
	"estado" text DEFAULT 'borrador' NOT NULL,
	"html" text NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "presentaciones_materia_numero_pk" PRIMARY KEY("materia","numero")
);
--> statement-breakpoint
ALTER TABLE "presentaciones" ADD CONSTRAINT "presentaciones_materia_materias_slug_fk" FOREIGN KEY ("materia") REFERENCES "public"."materias"("slug") ON DELETE cascade ON UPDATE no action;
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // A URL real é necessária para migrate/studio. O fallback permite gerar
    // migrações locais sem inventar ou versionar credenciais.
    url:
      process.env.DATABASE_URL ??
      "postgresql://placeholder:placeholder@localhost:5432/semac",
  },
  strict: true,
  verbose: true,
});

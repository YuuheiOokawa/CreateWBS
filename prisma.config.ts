import "dotenv/config";
import { defineConfig } from "prisma/config";

// `prisma generate` must work even when DATABASE_URL isn't set yet (e.g. a
// fresh Vercel build before the env var is configured) — it never connects
// to the database. Only `prisma migrate`/`db push` actually need a real URL,
// so fall back to a placeholder here instead of using the strict `env()`
// helper, which throws immediately when the variable is missing.
export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL ?? "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});

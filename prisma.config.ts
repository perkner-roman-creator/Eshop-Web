import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Next.js drží proměnné v .env.local, Prisma CLI ho ale samo nenačítá.
config({ path: ".env.local" });
config();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});

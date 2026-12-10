import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "./generated/prisma/client.js";
import { config } from "./config.js";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pool?: Pool;
};

const databaseUrl = new URL(config.databaseUrl);
const isLocalHost = ["localhost", "127.0.0.1", "::1", "database"].includes(
  databaseUrl.hostname,
);
const sslDisabled = databaseUrl.searchParams.get("sslmode") === "disable";

const pool =
  globalForPrisma.pool ??
  new Pool({
    connectionString: config.databaseUrl,
    max: 5,
    ssl: !isLocalHost && !sslDisabled ? { rejectUnauthorized: false } : undefined,
  });

const adapter = new PrismaPg(pool);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

globalForPrisma.pool = pool;
globalForPrisma.prisma = prisma;

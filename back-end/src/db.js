import pkg from "pg";

const { Pool } = pkg;

// On a cloud host (e.g. Render) DATABASE_URL is provided and requires SSL.
// Locally we fall back to the docker-compose / local Postgres settings.
const connectionString = process.env.DATABASE_URL;

export const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      host: process.env.PGHOST || "127.0.0.1",
      port: Number(process.env.PGPORT) || 55432,
      user: process.env.PGUSER || "numd_admin",
      password: process.env.PGPASSWORD || "qwer1234",
      database: process.env.PGDATABASE || "numdelivery",
    });

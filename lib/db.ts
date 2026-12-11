import pg from "pg";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://caritas:caritas@127.0.0.1:5432/caritas";

export const pool = new pg.Pool({ connectionString });

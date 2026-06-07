import { readFile } from "fs/promises";
import { join } from "path";
import process from "process";
import pg from "pg";

const { Pool } = pg;

const loadEnvFile = async (filename) => {
  try {
    const raw = await readFile(join(process.cwd(), filename), "utf-8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      const separator = trimmed.indexOf("=");
      if (separator === -1) continue;

      const key = trimmed.slice(0, separator).trim();
      const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // Env file is optional; direct shell env still works.
  }
};

await loadEnvFile(".env.local");
await loadEnvFile(".env");

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL belum diisi.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined
});

const createSchema = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      password TEXT NOT NULL,
      role TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      department TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      ticket_number TEXT NOT NULL,
      user_id TEXT NOT NULL,
      reporter_name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      latitude DOUBLE PRECISION NOT NULL,
      longitude DOUBLE PRECISION NOT NULL,
      address TEXT NOT NULL,
      upvote_count INTEGER NOT NULL DEFAULT 0,
      assigned_department TEXT,
      rejected_reason TEXT,
      attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
      history JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL,
      resolved_at TIMESTAMPTZ
    );
  `);
};

const migrate = async () => {
  const raw = await readFile(join(process.cwd(), "data", "db.json"), "utf-8");
  const db = JSON.parse(raw);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await createSchema(client);

    for (const user of db.users) {
      await client.query(
        `INSERT INTO users (id, name, email, phone, password, role)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           email = EXCLUDED.email,
           phone = EXCLUDED.phone,
           password = EXCLUDED.password,
           role = EXCLUDED.role`,
        [user.id, user.name, user.email, user.phone ?? null, user.password, user.role]
      );
    }

    for (const category of db.categories) {
      await client.query(
        `INSERT INTO categories (id, name, department)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           department = EXCLUDED.department`,
        [category.id, category.name, category.department]
      );
    }

    for (const report of db.reports) {
      await client.query(
        `INSERT INTO reports (
           id, ticket_number, user_id, reporter_name, title, description, category_id,
           status, latitude, longitude, address, upvote_count, assigned_department,
           rejected_reason, attachments, history, created_at, updated_at, resolved_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::jsonb, $16::jsonb, $17, $18, $19)
         ON CONFLICT (id) DO UPDATE SET
           ticket_number = EXCLUDED.ticket_number,
           user_id = EXCLUDED.user_id,
           reporter_name = EXCLUDED.reporter_name,
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           category_id = EXCLUDED.category_id,
           status = EXCLUDED.status,
           latitude = EXCLUDED.latitude,
           longitude = EXCLUDED.longitude,
           address = EXCLUDED.address,
           upvote_count = EXCLUDED.upvote_count,
           assigned_department = EXCLUDED.assigned_department,
           rejected_reason = EXCLUDED.rejected_reason,
           attachments = EXCLUDED.attachments,
           history = EXCLUDED.history,
           created_at = EXCLUDED.created_at,
           updated_at = EXCLUDED.updated_at,
           resolved_at = EXCLUDED.resolved_at`,
        [
          report.id,
          report.ticketNumber,
          report.userId,
          report.reporterName,
          report.title,
          report.description,
          report.categoryId,
          report.status,
          report.latitude,
          report.longitude,
          report.address,
          report.upvoteCount,
          report.assignedDepartment ?? null,
          report.rejectedReason ?? null,
          JSON.stringify(report.attachments ?? []),
          JSON.stringify(report.history ?? []),
          report.createdAt,
          report.updatedAt,
          report.resolvedAt ?? null
        ]
      );
    }

    await client.query("COMMIT");
    console.log(`Migrasi selesai: ${db.users.length} user, ${db.categories.length} kategori, ${db.reports.length} laporan.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});

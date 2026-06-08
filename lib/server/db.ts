import { promises as fs } from "fs";
import path from "path";
import { Pool } from "pg";
import { Report, Category, Role } from "../types";

export type UserRecord = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: Role;
  department?: string;  // untuk petugas dinas
};

export type Database = {
  users: UserRecord[];
  categories: Category[];
  reports: Report[];
};

const dbPath = path.join(process.cwd(), "data", "db.json");
const usePostgres = Boolean(process.env.DATABASE_URL);

let pool: Pool | null = null;
let schemaReady = false;

const getPool = () => {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined
    });
  }
  return pool;
};

const parseJson = <T>(value: unknown, fallback: T): T => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") return JSON.parse(value) as T;
  return value as T;
};

const ensurePostgresSchema = async () => {
  if (schemaReady) return;
  const client = await getPool().connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        password TEXT NOT NULL,
        role TEXT NOT NULL,
        department TEXT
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
    schemaReady = true;
  } finally {
    client.release();
  }
};

export const readDB = async (): Promise<Database> => {
  if (usePostgres) {
    await ensurePostgresSchema();
    const [usersResult, categoriesResult, reportsResult] = await Promise.all([
      getPool().query("SELECT * FROM users ORDER BY id"),
      getPool().query("SELECT * FROM categories ORDER BY id"),
      getPool().query("SELECT * FROM reports ORDER BY created_at DESC")
    ]);

    return {
      users: usersResult.rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone ?? undefined,
        password: row.password,
        role: row.role as Role,
        department: row.department ?? undefined
      })),
      categories: categoriesResult.rows.map((row) => ({
        id: Number(row.id),
        name: row.name,
        department: row.department
      })),
      reports: reportsResult.rows.map((row) => ({
        id: row.id,
        ticketNumber: row.ticket_number,
        userId: row.user_id,
        reporterName: row.reporter_name,
        title: row.title,
        description: row.description,
        categoryId: Number(row.category_id),
        status: row.status,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        address: row.address,
        upvoteCount: Number(row.upvote_count),
        assignedDepartment: row.assigned_department ?? undefined,
        rejectedReason: row.rejected_reason ?? undefined,
        attachments: parseJson(row.attachments, []),
        history: parseJson(row.history, []),
        createdAt: new Date(row.created_at).toISOString(),
        updatedAt: new Date(row.updated_at).toISOString(),
        resolvedAt: row.resolved_at ? new Date(row.resolved_at).toISOString() : undefined
      }))
    };
  }

  const raw = await fs.readFile(dbPath, "utf-8");
  return JSON.parse(raw) as Database;
};

export const writeDB = async (data: Database) => {
  if (usePostgres) {
    await ensurePostgresSchema();
    const client = await getPool().connect();
    try {
      await client.query("BEGIN");

      await client.query("DELETE FROM reports WHERE NOT (id = ANY($1::text[]))", [
        data.reports.map((report) => report.id)
      ]);
      await client.query("DELETE FROM categories WHERE NOT (id = ANY($1::int[]))", [
        data.categories.map((category) => category.id)
      ]);
      await client.query("DELETE FROM users WHERE NOT (id = ANY($1::text[]))", [
        data.users.map((user) => user.id)
      ]);

      for (const user of data.users) {
        await client.query(
          `INSERT INTO users (id, name, email, phone, password, role, department)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             email = EXCLUDED.email,
             phone = EXCLUDED.phone,
             password = EXCLUDED.password,
             role = EXCLUDED.role,
             department = EXCLUDED.department`,
          [user.id, user.name, user.email, user.phone ?? null, user.password, user.role, user.department ?? null]
        );
      }

      for (const category of data.categories) {
        await client.query(
          `INSERT INTO categories (id, name, department)
           VALUES ($1, $2, $3)
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             department = EXCLUDED.department`,
          [category.id, category.name, category.department]
        );
      }

      for (const report of data.reports) {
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
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    return;
  }

  await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
};

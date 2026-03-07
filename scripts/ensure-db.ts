#!/usr/bin/env bun
/**
 * Ensures PostgreSQL is running and rmint_dev database exists.
 *
 * 1. Starts PostgreSQL via docker-compose if Docker is available
 * 2. Waits for the database to accept connections
 * 3. Creates rmint_dev if it doesn't exist (when using existing Postgres)
 *
 * Usage: bun scripts/ensure-db.ts
 */

const DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://rmint:rmint@localhost:5432/rmint_dev";

async function waitForDb(maxAttempts = 30): Promise<boolean> {
  const { Pool } = await import("pg");
  const pool = new Pool({
    connectionString: DATABASE_URL.replace(/\/[^/]+$/, "/postgres"),
  });

  for (let i = 0; i < maxAttempts; i++) {
    try {
      await pool.query("SELECT 1");
      await pool.end();
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  await pool.end();
  return false;
}

async function createDbIfNeeded(): Promise<boolean> {
  const { Pool } = await import("pg");
  const adminUrl = DATABASE_URL.replace(/\/[^/]+(\?.*)?$/, "/postgres$1");
  const match = DATABASE_URL.match(/\/([^/?]+)(\?|$)/);
  const dbName = match ? match[1] : "rmint_dev";

  const pool = new Pool({ connectionString: adminUrl });
  try {
    const res = await pool.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);
    if (res.rows.length === 0) {
      const safeName = dbName.replace(/[^a-zA-Z0-9_]/g, "");
      if (!safeName) throw new Error("Invalid database name");
      await pool.query(`CREATE DATABASE "${safeName}"`);
      console.log(`  Created database: ${safeName}`);
    }
    return true;
  } catch (e) {
    console.error("  Failed to create database:", e);
    return false;
  } finally {
    await pool.end();
  }
}

async function main() {
  console.log("\n  Ensuring PostgreSQL is ready...\n");

  const url = new URL(DATABASE_URL.replace("postgresql://", "http://"));
  const host = url.hostname;
  const port = url.port || "5432";

  if (process.env.SKIP_DOCKER !== "1") {
    const { spawn } = await import("node:child_process");
    const { existsSync } = await import("node:fs");
    const { join } = await import("node:path");
    const composePath = join(process.cwd(), "docker-compose.yml");
    const hasDocker = Bun.which("docker");
    if (existsSync(composePath) && hasDocker) {
      console.log("  Starting PostgreSQL (docker compose up -d postgres)...");
      try {
        const proc = spawn("docker", ["compose", "up", "-d", "postgres"], {
          stdio: "inherit",
          cwd: process.cwd(),
        });
        await new Promise<void>((resolve, reject) => {
          proc.on("close", (code) =>
            code === 0 ? resolve() : reject(new Error(`docker compose exited ${code}`)),
          );
        });
      } catch (err) {
        const code = (err as NodeJS.ErrnoException)?.code;
        const msg = String((err as Error)?.message ?? "");
        if (code === "ENOENT" || msg.includes("exited") || msg.includes("not found")) {
          console.log("  Docker not available or failed. Assuming PostgreSQL is already running.");
        } else {
          throw err;
        }
      }
    }
  }

  console.log(`  Waiting for PostgreSQL at ${host}:${port}...`);
  const ready = await waitForDb();
  if (!ready) {
    console.error("\n  PostgreSQL did not become ready. Is it running?");
    console.error("  Run: docker compose up -d postgres");
    console.error("  Or start PostgreSQL manually and ensure rmint_dev exists.\n");
    process.exit(1);
  }

  const created = await createDbIfNeeded();
  if (!created) {
    process.exit(1);
  }

  console.log("  Database ready.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

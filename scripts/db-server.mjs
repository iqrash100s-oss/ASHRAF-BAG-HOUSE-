/* ============================================================
 * Local PostgreSQL (embedded) for development.
 * Runs a real PostgreSQL server as an ordinary user process —
 * no sudo, no system service. Used by Phase 2+.
 *
 *   node scripts/db-server.mjs
 *
 * Connection: postgresql://postgres:ashraf_dev_password@127.0.0.1:5433/ashraf
 * ============================================================ */
import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// IMPORTANT: keep the data directory OUTSIDE the project folder —
// PostgreSQL WAL writes would otherwise stall the Next.js file watcher.
const dataDir = process.env.PGDATA_DIR || path.join(root, "..", ".ashraf-pgdata");
const PORT = Number(process.env.DB_PORT || 5433);

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "postgres",
  password: "ashraf_dev_password",
  port: PORT,
  persistent: true,
});

async function main() {
  try {
    await pg.initialise();
    console.log("[db] cluster initialised at", dataDir);
  } catch {
    console.log("[db] cluster already initialised — reusing");
  }

  await pg.start();
  console.log(`[db] PostgreSQL started on 127.0.0.1:${PORT}`);

  try {
    await pg.createDatabase("ashraf");
    console.log("[db] database 'ashraf' created");
  } catch {
    console.log("[db] database 'ashraf' already exists");
  }

  console.log("[db] ready → postgresql://postgres:ashraf_dev_password@127.0.0.1:" + PORT + "/ashraf");

  const shutdown = async () => {
    console.log("[db] stopping…");
    try {
      await pg.stop();
    } finally {
      process.exit(0);
    }
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);

  // Keep the process alive — the server runs as our child.
  setInterval(() => {}, 1 << 30);
}

main().catch((err) => {
  console.error("[db] failed to start:", err);
  process.exit(1);
});

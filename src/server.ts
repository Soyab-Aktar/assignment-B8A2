import { app } from "./app.js";
import { initDb } from "./config/db.js";
import { env } from "./config/env.js";

async function startServer(): Promise<void> {
  await initDb();
  app.listen(env.port, () => {
    console.log(`EventHive server listening on port ${env.port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

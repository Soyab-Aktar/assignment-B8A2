import { app } from "./app";
import { initDb } from "./config/db";
import { env } from "./config/env";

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

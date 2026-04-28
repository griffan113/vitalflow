import { createApp } from "./app";
import { env } from "./config/env";
import { connectDatabase, disconnectDatabase } from "./config/database";

async function main() {
  await connectDatabase();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`[api] VitalFlow API rodando em http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[api] Recebido ${signal}, encerrando...`);
    server.close(() => {
      void disconnectDatabase().finally(() => process.exit(0));
    });
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("[api] Falha ao iniciar:", err);
  process.exit(1);
});

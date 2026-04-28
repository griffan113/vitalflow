import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { pacientesRouter } from "./modules/pacientes/paciente.routes";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes";
import { errorHandler } from "./middleware/error-handler";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "vitalflow-api" });
  });

  app.use("/api/pacientes", pacientesRouter);
  app.use("/api/dashboard", dashboardRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Recurso não encontrado" });
  });

  app.use(errorHandler);

  return app;
}

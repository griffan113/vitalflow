import { Router } from "express";
import * as controller from "./paciente.controller";

export const pacientesRouter = Router();

pacientesRouter.get("/", controller.list);
pacientesRouter.post("/", controller.create);
pacientesRouter.get("/:id", controller.getOne);
pacientesRouter.patch("/:id", controller.update);
pacientesRouter.delete("/:id", controller.remove);
pacientesRouter.post("/:id/historico", controller.addHistoricoEntry);
pacientesRouter.patch("/:id/telemetria", controller.updateTelemetriaEntry);

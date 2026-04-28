import type { Request, Response, NextFunction } from "express";
import {
  addHistoricoSchema,
  createPacienteSchema,
  updatePacienteSchema,
  updateTelemetriaSchema,
} from "./paciente.schema";
import * as service from "./paciente.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(String(req.query.limit ?? "10"), 10) || 10),
    );
    const search = req.query.search
      ? String(req.query.search).trim()
      : undefined;
    const genero = req.query.genero ? String(req.query.genero) : undefined;
    const plano_saude = req.query.plano_saude
      ? String(req.query.plano_saude)
      : undefined;

    const result = await service.listPacientes({
      page,
      limit,
      search,
      genero,
      plano_saude,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const paciente = await service.getPacienteById(req.params.id);
    if (!paciente) {
      return res.status(404).json({ message: "Paciente não encontrado" });
    }
    res.json(paciente);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPacienteSchema.parse(req.body);
    const created = await service.createPaciente(data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updatePacienteSchema.parse(req.body);
    const updated = await service.updatePaciente(req.params.id, data);
    if (!updated)
      return res.status(404).json({ message: "Paciente não encontrado" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function addHistoricoEntry(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = addHistoricoSchema.parse(req.body);
    const updated = await service.addHistorico(req.params.id, data);
    if (!updated)
      return res.status(404).json({ message: "Paciente não encontrado" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function updateTelemetriaEntry(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = updateTelemetriaSchema.parse(req.body);
    const updated = await service.updateTelemetria(req.params.id, data);
    if (!updated)
      return res.status(404).json({ message: "Paciente não encontrado" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const removed = await service.deletePaciente(req.params.id);
    if (!removed)
      return res.status(404).json({ message: "Paciente não encontrado" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

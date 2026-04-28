import type { FilterQuery } from "mongoose";
import { PacienteModel } from "./paciente.model";
import type {
  CreatePacienteInput,
  UpdatePacienteInput,
} from "./paciente.schema";

export interface ListPacientesParams {
  page: number;
  limit: number;
  search?: string;
  genero?: string;
  plano_saude?: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function generateNextPacienteId(): Promise<string> {
  const last = await PacienteModel.findOne({ paciente_id: /^VF-\d+$/ })
    .sort({ paciente_id: -1 })
    .select("paciente_id")
    .lean();

  let next = 1;
  if (last?.paciente_id) {
    const match = /^VF-(\d+)$/.exec(last.paciente_id);
    if (match) next = parseInt(match[1], 10) + 1;
  }
  return `VF-${String(next).padStart(3, "0")}`;
}

export async function listPacientes(params: ListPacientesParams) {
  const { page, limit, search, genero, plano_saude } = params;
  const filter: FilterQuery<unknown> = {};

  if (search) {
    const safe = escapeRegex(search);
    filter.$or = [
      { nome: { $regex: safe, $options: "i" } },
      { paciente_id: { $regex: safe, $options: "i" } },
    ];
  }
  if (genero) filter.genero = genero;
  if (plano_saude) filter.plano_saude = plano_saude;

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    PacienteModel.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PacienteModel.countDocuments(filter),
  ]);

  return {
    data,
    pageInfo: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getPacienteById(id: string) {
  return PacienteModel.findOne({ paciente_id: id }).lean();
}

export async function createPaciente(input: CreatePacienteInput) {
  // Tenta inserir; em colisão de paciente_id, recalcula e tenta de novo (até 5x).
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const paciente_id = await generateNextPacienteId();
    try {
      const created = await PacienteModel.create({ paciente_id, ...input });
      return created.toObject();
    } catch (err: unknown) {
      const isDup =
        typeof err === "object" &&
        err !== null &&
        (err as { code?: number }).code === 11000;
      if (!isDup) throw err;
    }
  }
  throw new Error(
    "Não foi possível gerar um paciente_id único após múltiplas tentativas",
  );
}

export async function updatePaciente(id: string, input: UpdatePacienteInput) {
  return PacienteModel.findOneAndUpdate(
    { paciente_id: id },
    { $set: input },
    { new: true, runValidators: true },
  ).lean();
}

export async function addHistorico(id: string, entry: Record<string, unknown>) {
  return PacienteModel.findOneAndUpdate(
    { paciente_id: id },
    { $push: { historico_clinico: entry } },
    { new: true, runValidators: true },
  ).lean();
}

export async function updateTelemetria(
  id: string,
  data: Record<string, unknown>,
) {
  const set: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    set[`telemetria_wearable.${k}`] = v;
  }
  return PacienteModel.findOneAndUpdate(
    { paciente_id: id },
    { $set: set },
    { new: true, runValidators: true },
  ).lean();
}

export async function deletePaciente(id: string) {
  return PacienteModel.findOneAndDelete({ paciente_id: id }).lean();
}

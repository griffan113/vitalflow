import { apiFetch } from "./client";
import type {
  ListResponse,
  Paciente,
  HistoricoEntrada,
  TelemetriaWearable,
  FiltrosResponse,
} from "@/types/paciente";

export interface ListPacientesQuery {
  page?: number;
  limit?: number;
  search?: string;
  genero?: string;
  plano_saude?: string;
}

export function listPacientes(query: ListPacientesQuery = {}) {
  return apiFetch<ListResponse<Paciente>>("/pacientes", {
    query: { ...query },
  });
}

export function getPaciente(id: string) {
  return apiFetch<Paciente>(`/pacientes/${id}`);
}

export function createPaciente(
  data: Omit<Paciente, "_id" | "paciente_id" | "createdAt" | "updatedAt">,
) {
  return apiFetch<Paciente>("/pacientes", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updatePaciente(id: string, data: Partial<Paciente>) {
  return apiFetch<Paciente>(`/pacientes/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deletePaciente(id: string) {
  return apiFetch<void>(`/pacientes/${id}`, { method: "DELETE" });
}

export function addHistorico(id: string, entry: HistoricoEntrada) {
  return apiFetch<Paciente>(`/pacientes/${id}/historico`, {
    method: "POST",
    body: JSON.stringify(entry),
  });
}

export function updateTelemetria(
  id: string,
  data: Partial<TelemetriaWearable>,
) {
  return apiFetch<Paciente>(`/pacientes/${id}/telemetria`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function getFiltros() {
  return apiFetch<FiltrosResponse>("/dashboard/filtros");
}

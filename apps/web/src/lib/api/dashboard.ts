import { apiFetch } from "./client";
import type { DashboardOverview } from "@/types/paciente";

export function getOverview() {
  return apiFetch<DashboardOverview>("/dashboard/overview");
}

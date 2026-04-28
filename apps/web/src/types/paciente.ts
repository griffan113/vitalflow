export interface Contato {
  tipo: string;
  valor: string;
}

export interface HistoricoEntrada {
  data: string;
  tipo: string;
  diagnostico?: string;
  medico?: string;
  item?: string;
  resultado?: string;
  observacoes?: string;
  [key: string]: unknown;
}

export interface TelemetriaWearable {
  bpm_medio: number;
  passos_hoje: number;
  alerta_critico: boolean;
}

export interface Paciente {
  _id?: string;
  paciente_id: string;
  nome: string;
  idade: number;
  genero: string;
  contatos: Contato[];
  plano_saude: string;
  historico_clinico: HistoricoEntrada[];
  telemetria_wearable: TelemetriaWearable;
  createdAt?: string;
  updatedAt?: string;
}

export interface PageInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ListResponse<T> {
  data: T[];
  pageInfo: PageInfo;
}

export interface DashboardOverview {
  total: number;
  alertas_criticos: number;
  bpm_medio: number;
  passos_medio: number;
}

export interface FiltrosResponse {
  generos: string[];
  planos: string[];
}

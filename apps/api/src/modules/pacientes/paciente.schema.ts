import { z } from "zod";

export const contatoSchema = z.object({
  tipo: z.string().min(1, "Tipo é obrigatório"),
  valor: z.string().min(1, "Valor é obrigatório"),
});

export const historicoSchema = z
  .object({
    data: z.string().min(1, "Data é obrigatória"),
    tipo: z.string().min(1, "Tipo é obrigatório"),
    diagnostico: z.string().optional(),
    medico: z.string().optional(),
    item: z.string().optional(),
    resultado: z.string().optional(),
    observacoes: z.string().optional(),
  })
  .passthrough();

export const telemetriaSchema = z.object({
  bpm_medio: z.number().min(0).default(0),
  passos_hoje: z.number().min(0).default(0),
  alerta_critico: z.boolean().default(false),
});

export const createPacienteSchema = z.object({
  nome: z.string().min(2, "Nome é obrigatório"),
  idade: z.number().int().min(0).max(150),
  genero: z.string().min(1, "Gênero é obrigatório"),
  plano_saude: z.string().min(1, "Plano de saúde é obrigatório"),
  contatos: z.array(contatoSchema).default([]),
  historico_clinico: z.array(historicoSchema).default([]),
  telemetria_wearable: telemetriaSchema.default({
    bpm_medio: 0,
    passos_hoje: 0,
    alerta_critico: false,
  }),
});

export const updatePacienteSchema = createPacienteSchema.partial();

export const addHistoricoSchema = historicoSchema;

export const updateTelemetriaSchema = telemetriaSchema.partial();

export type CreatePacienteInput = z.infer<typeof createPacienteSchema>;
export type UpdatePacienteInput = z.infer<typeof updatePacienteSchema>;

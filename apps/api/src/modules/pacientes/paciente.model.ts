import { Schema, model, type InferSchemaType } from "mongoose";

const ContatoSchema = new Schema(
  {
    tipo: { type: String, required: true, trim: true },
    valor: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const HistoricoClinicoSchema = new Schema(
  {
    data: { type: String, required: true },
    tipo: { type: String, required: true, trim: true },
    diagnostico: { type: String, trim: true },
    medico: { type: String, trim: true },
    item: { type: String, trim: true },
    resultado: { type: String, trim: true },
    observacoes: { type: String, trim: true },
  },
  { _id: false, strict: false },
);

const TelemetriaWearableSchema = new Schema(
  {
    bpm_medio: { type: Number, default: 0 },
    passos_hoje: { type: Number, default: 0 },
    alerta_critico: { type: Boolean, default: false },
  },
  { _id: false },
);

const PacienteSchema = new Schema(
  {
    paciente_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    nome: { type: String, required: true, trim: true, index: true },
    idade: { type: Number, required: true, min: 0 },
    genero: { type: String, required: true, trim: true, index: true },
    contatos: { type: [ContatoSchema], default: [] },
    plano_saude: { type: String, required: true, trim: true, index: true },
    historico_clinico: { type: [HistoricoClinicoSchema], default: [] },
    telemetria_wearable: {
      type: TelemetriaWearableSchema,
      default: () => ({}),
    },
  },
  {
    collection: "pacientes",
    timestamps: true,
    versionKey: false,
  },
);

export type Paciente = InferSchemaType<typeof PacienteSchema> & { _id: string };

export const PacienteModel = model("Paciente", PacienteSchema);

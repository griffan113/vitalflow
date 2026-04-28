import { PacienteModel } from "../pacientes/paciente.model";

export async function getOverview() {
  const [agg] = await PacienteModel.aggregate([
    {
      $facet: {
        total: [{ $count: "value" }],
        alertas: [
          { $match: { "telemetria_wearable.alerta_critico": true } },
          { $count: "value" },
        ],
        medias: [
          {
            $group: {
              _id: null,
              bpm_medio: { $avg: "$telemetria_wearable.bpm_medio" },
              passos_medio: { $avg: "$telemetria_wearable.passos_hoje" },
            },
          },
        ],
      },
    },
  ]);

  const total = agg?.total?.[0]?.value ?? 0;
  const alertas_criticos = agg?.alertas?.[0]?.value ?? 0;
  const bpm_medio = Math.round(agg?.medias?.[0]?.bpm_medio ?? 0);
  const passos_medio = Math.round(agg?.medias?.[0]?.passos_medio ?? 0);

  return { total, alertas_criticos, bpm_medio, passos_medio };
}

export async function getDistinctValues() {
  const [generos, planos] = await Promise.all([
    PacienteModel.distinct("genero"),
    PacienteModel.distinct("plano_saude"),
  ]);
  return {
    generos: (generos as string[]).filter(Boolean).sort(),
    planos: (planos as string[]).filter(Boolean).sort(),
  };
}

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  addHistorico,
  getPaciente,
  updatePaciente,
  updateTelemetria,
} from "@/lib/api/pacientes";
import type { HistoricoEntrada, Paciente } from "@/types/paciente";

interface Props {
  pacienteId: string | null;
  onOpenChange: (open: boolean) => void;
}

const tiposHistorico = [
  "Consulta",
  "Exame",
  "Procedimento",
  "Internação",
  "Outro",
];

export function PacienteDetailDialog({ pacienteId, onOpenChange }: Props) {
  const open = !!pacienteId;
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["paciente", pacienteId],
    queryFn: () => getPaciente(pacienteId as string),
    enabled: open,
  });

  const paciente = query.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {paciente ? paciente.nome : "Detalhes do paciente"}
          </DialogTitle>
          <DialogDescription>
            {paciente ? `ID: ${paciente.paciente_id}` : "Carregando..."}
          </DialogDescription>
        </DialogHeader>

        {query.isLoading || !paciente ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <DetailBody
            paciente={paciente}
            onChange={() => qc.invalidateQueries({ queryKey: ["pacientes"] })}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DetailBody({
  paciente,
  onChange,
}: {
  paciente: Paciente;
  onChange: () => void;
}) {
  const qc = useQueryClient();
  const id = paciente.paciente_id;

  const [basics, setBasics] = useState({
    nome: paciente.nome,
    idade: paciente.idade,
    genero: paciente.genero,
    plano_saude: paciente.plano_saude,
  });

  const [tele, setTele] = useState({
    bpm_medio: paciente.telemetria_wearable?.bpm_medio ?? 0,
    passos_hoje: paciente.telemetria_wearable?.passos_hoje ?? 0,
    alerta_critico: !!paciente.telemetria_wearable?.alerta_critico,
  });

  const [novoHist, setNovoHist] = useState<HistoricoEntrada>({
    data: new Date().toISOString().slice(0, 10),
    tipo: "Consulta",
    diagnostico: "",
    medico: "",
  });

  useEffect(() => {
    setBasics({
      nome: paciente.nome,
      idade: paciente.idade,
      genero: paciente.genero,
      plano_saude: paciente.plano_saude,
    });
    setTele({
      bpm_medio: paciente.telemetria_wearable?.bpm_medio ?? 0,
      passos_hoje: paciente.telemetria_wearable?.passos_hoje ?? 0,
      alerta_critico: !!paciente.telemetria_wearable?.alerta_critico,
    });
  }, [paciente]);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["paciente", id] });
    qc.invalidateQueries({ queryKey: ["pacientes"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    onChange();
  };

  const updateBasics = useMutation({
    mutationFn: () => updatePaciente(id, basics),
    onSuccess: invalidate,
  });

  const updateTele = useMutation({
    mutationFn: () => updateTelemetria(id, tele),
    onSuccess: invalidate,
  });

  const addHist = useMutation({
    mutationFn: () => addHistorico(id, novoHist),
    onSuccess: () => {
      invalidate();
      setNovoHist({
        data: new Date().toISOString().slice(0, 10),
        tipo: "Consulta",
        diagnostico: "",
        medico: "",
      });
    },
  });

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Dados básicos</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Nome">
            <Input
              value={basics.nome}
              onChange={(e) =>
                setBasics((s) => ({ ...s, nome: e.target.value }))
              }
            />
          </Field>
          <Field label="Idade">
            <Input
              type="number"
              min={0}
              value={basics.idade}
              onChange={(e) =>
                setBasics((s) => ({ ...s, idade: Number(e.target.value) }))
              }
            />
          </Field>
          <Field label="Gênero">
            <Select
              value={basics.genero}
              onValueChange={(v) => setBasics((s) => ({ ...s, genero: v }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Feminino">Feminino</SelectItem>
                <SelectItem value="Masculino">Masculino</SelectItem>
                <SelectItem value="Outro">Outro</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Plano de saúde">
            <Input
              value={basics.plano_saude}
              onChange={(e) =>
                setBasics((s) => ({ ...s, plano_saude: e.target.value }))
              }
            />
          </Field>
        </div>
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={() => updateBasics.mutate()}
            disabled={updateBasics.isPending}
          >
            <Save className="h-4 w-4" />
            {updateBasics.isPending ? "Salvando..." : "Salvar dados"}
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Contatos</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {(paciente.contatos?.length ?? 0) === 0 && (
            <p className="text-xs text-muted-foreground">
              Nenhum contato cadastrado.
            </p>
          )}
          {(paciente.contatos ?? []).map((c, i) => (
            <Badge key={i} variant="outline" className="font-normal">
              <span className="mr-1 text-muted-foreground">{c.tipo}:</span>
              {c.valor}
            </Badge>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Telemetria wearable</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="BPM médio">
            <Input
              type="number"
              min={0}
              value={tele.bpm_medio}
              onChange={(e) =>
                setTele((s) => ({ ...s, bpm_medio: Number(e.target.value) }))
              }
            />
          </Field>
          <Field label="Passos hoje">
            <Input
              type="number"
              min={0}
              value={tele.passos_hoje}
              onChange={(e) =>
                setTele((s) => ({ ...s, passos_hoje: Number(e.target.value) }))
              }
            />
          </Field>
          <Field label="Alerta crítico">
            <label className="flex h-10 items-center gap-2 rounded-md border bg-background px-3 text-sm">
              <input
                type="checkbox"
                checked={tele.alerta_critico}
                onChange={(e) =>
                  setTele((s) => ({ ...s, alerta_critico: e.target.checked }))
                }
                className="h-4 w-4"
              />
              Ativo
            </label>
          </Field>
        </div>
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => updateTele.mutate()}
            disabled={updateTele.isPending}
          >
            <Save className="h-4 w-4" />
            {updateTele.isPending ? "Atualizando..." : "Atualizar telemetria"}
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Histórico clínico</h3>
        <div className="space-y-2">
          {(paciente.historico_clinico?.length ?? 0) === 0 && (
            <p className="text-xs text-muted-foreground">
              Nenhuma entrada registrada.
            </p>
          )}
          {(paciente.historico_clinico ?? [])
            .slice()
            .sort((a, b) => (b.data || "").localeCompare(a.data || ""))
            .map((h, i) => (
              <div
                key={i}
                className="rounded-md border bg-muted/40 p-3 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{h.tipo}</span>
                  <span className="text-muted-foreground">
                    {h.data && new Date(h.data).toLocaleDateString("pt-BR")}
                  </span>
                  {h.medico && (
                    <Badge variant="outline" className="font-normal">
                      {h.medico}
                    </Badge>
                  )}
                </div>
                {h.diagnostico && (
                  <p className="mt-1 text-muted-foreground">
                    Diagnóstico: {h.diagnostico}
                  </p>
                )}
                {h.item && (
                  <p className="mt-1 text-muted-foreground">
                    Item: {h.item} {h.resultado ? `— ${h.resultado}` : ""}
                  </p>
                )}
                {h.observacoes && (
                  <p className="mt-1 text-muted-foreground">{h.observacoes}</p>
                )}
              </div>
            ))}
        </div>

        <div className="rounded-md border p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Adicionar entrada
          </p>
          <div className="grid gap-3 md:grid-cols-4">
            <Field label="Data">
              <Input
                type="date"
                value={novoHist.data}
                onChange={(e) =>
                  setNovoHist((s) => ({ ...s, data: e.target.value }))
                }
              />
            </Field>
            <Field label="Tipo">
              <Select
                value={novoHist.tipo}
                onValueChange={(v) => setNovoHist((s) => ({ ...s, tipo: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tiposHistorico.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Médico">
              <Input
                value={novoHist.medico ?? ""}
                onChange={(e) =>
                  setNovoHist((s) => ({ ...s, medico: e.target.value }))
                }
              />
            </Field>
            <Field label="Diagnóstico / item">
              <Input
                value={novoHist.diagnostico ?? ""}
                onChange={(e) =>
                  setNovoHist((s) => ({ ...s, diagnostico: e.target.value }))
                }
              />
            </Field>
          </div>
          <div className="mt-3 flex justify-end">
            <Button
              size="sm"
              onClick={() => addHist.mutate()}
              disabled={addHist.isPending || !novoHist.data || !novoHist.tipo}
            >
              <Plus className="h-4 w-4" />
              {addHist.isPending ? "Adicionando..." : "Adicionar ao histórico"}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

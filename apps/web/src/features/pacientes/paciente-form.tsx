import { useFieldArray, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { createPaciente } from "@/lib/api/pacientes";

const schema = z.object({
  nome: z.string().min(2, "Informe o nome"),
  idade: z.coerce.number().int().min(0).max(150),
  genero: z.string().min(1, "Selecione o gênero"),
  plano_saude: z.string().min(1, "Informe o plano de saúde"),
  contatos: z
    .array(
      z.object({
        tipo: z.string().min(1, "Tipo"),
        valor: z.string().min(1, "Valor"),
      }),
    )
    .default([]),
  telemetria_wearable: z.object({
    bpm_medio: z.coerce.number().min(0).default(0),
    passos_hoje: z.coerce.number().min(0).default(0),
    alerta_critico: z.boolean().default(false),
  }),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const tiposContato = ["celular", "email", "telefone", "whatsapp"];

export function PacienteFormDialog({ open, onOpenChange }: Props) {
  const qc = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nome: "",
      idade: 0,
      genero: "",
      plano_saude: "",
      contatos: [{ tipo: "celular", valor: "" }],
      telemetria_wearable: {
        bpm_medio: 0,
        passos_hoje: 0,
        alerta_critico: false,
      },
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "contatos",
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      createPaciente({
        ...values,
        historico_clinico: [],
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pacientes"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["filtros"] });
      form.reset();
      onOpenChange(false);
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (values) =>
    mutation.mutate(values);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Novo paciente</DialogTitle>
          <DialogDescription>
            O ID do paciente (VF-XXX) será gerado automaticamente.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <section className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="nome">Nome completo</Label>
              <Input id="nome" {...form.register("nome")} />
              {form.formState.errors.nome && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.nome.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="idade">Idade</Label>
              <Input
                id="idade"
                type="number"
                min={0}
                {...form.register("idade")}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Gênero</Label>
              <Select
                value={form.watch("genero")}
                onValueChange={(v) =>
                  form.setValue("genero", v, { shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Feminino">Feminino</SelectItem>
                  <SelectItem value="Masculino">Masculino</SelectItem>
                  <SelectItem value="Outro">Outro</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.genero && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.genero.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="plano_saude">Plano de saúde</Label>
              <Input id="plano_saude" {...form.register("plano_saude")} />
            </div>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Contatos</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ tipo: "celular", valor: "" })}
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar
              </Button>
            </div>
            <div className="space-y-2">
              {fields.map((field, idx) => (
                <div
                  key={field.id}
                  className="grid gap-2 md:grid-cols-[160px_1fr_auto]"
                >
                  <Select
                    value={form.watch(`contatos.${idx}.tipo`)}
                    onValueChange={(v) =>
                      form.setValue(`contatos.${idx}.tipo`, v, {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {tiposContato.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Valor"
                    {...form.register(`contatos.${idx}.valor` as const)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(idx)}
                    aria-label="Remover contato"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <Label>Telemetria wearable</Label>
            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="bpm" className="text-xs text-muted-foreground">
                  BPM médio
                </Label>
                <Input
                  id="bpm"
                  type="number"
                  min={0}
                  {...form.register("telemetria_wearable.bpm_medio")}
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="passos"
                  className="text-xs text-muted-foreground"
                >
                  Passos hoje
                </Label>
                <Input
                  id="passos"
                  type="number"
                  min={0}
                  {...form.register("telemetria_wearable.passos_hoje")}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Alerta crítico
                </Label>
                <label className="flex h-10 items-center gap-2 rounded-md border bg-background px-3 text-sm">
                  <input
                    type="checkbox"
                    {...form.register("telemetria_wearable.alerta_critico")}
                    className="h-4 w-4"
                  />
                  Ativo
                </label>
              </div>
            </div>
          </section>

          {mutation.isError && (
            <p className="text-sm text-destructive">
              {(mutation.error as Error).message}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Salvando..." : "Cadastrar paciente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

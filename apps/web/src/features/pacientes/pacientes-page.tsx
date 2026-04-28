import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Eye,
  Trash2,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deletePaciente, getFiltros, listPacientes } from "@/lib/api/pacientes";
import type { Paciente } from "@/types/paciente";
import { PacienteFormDialog } from "./paciente-form.tsx";
import { PacienteDetailDialog } from "./paciente-detail.tsx";

const ALL = "__all__";

export function PacientesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [genero, setGenero] = useState<string>(ALL);
  const [plano, setPlano] = useState<string>(ALL);

  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Paciente | null>(null);

  const filtrosQuery = useQuery({ queryKey: ["filtros"], queryFn: getFiltros });

  const limit = 10;
  const listQuery = useQuery({
    queryKey: ["pacientes", { page, limit, search, genero, plano }],
    queryFn: () =>
      listPacientes({
        page,
        limit,
        search: search || undefined,
        genero: genero === ALL ? undefined : genero,
        plano_saude: plano === ALL ? undefined : plano,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePaciente(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pacientes"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      setDeleteTarget(null);
    },
  });

  const pacientes = listQuery.data?.data ?? [];
  const pageInfo = listQuery.data?.pageInfo;

  const showingRange = useMemo(() => {
    if (!pageInfo || pageInfo.total === 0) return "0 de 0";
    const start = (pageInfo.page - 1) * pageInfo.limit + 1;
    const end = Math.min(pageInfo.page * pageInfo.limit, pageInfo.total);
    return `${start}–${end} de ${pageInfo.total}`;
  }, [pageInfo]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pacientes</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie cadastros, histórico clínico e telemetria.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Novo paciente
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 p-4 md:p-6">
          <div className="grid gap-3 md:grid-cols-[1fr_180px_220px_auto]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                setSearch(searchInput.trim());
              }}
              className="relative"
            >
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou ID (VF-001)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9"
              />
            </form>
            <Select
              value={genero}
              onValueChange={(v) => {
                setGenero(v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Gênero" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos os gêneros</SelectItem>
                {filtrosQuery.data?.generos.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={plano}
              onValueChange={(v) => {
                setPlano(v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Plano de saúde" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos os planos</SelectItem>
                {filtrosQuery.data?.planos.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(search || genero !== ALL || plano !== ALL) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearch("");
                  setSearchInput("");
                  setGenero(ALL);
                  setPlano(ALL);
                  setPage(1);
                }}
              >
                Limpar
              </Button>
            )}
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Idade</TableHead>
                  <TableHead>Gênero</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead>BPM</TableHead>
                  <TableHead>Alerta</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listQuery.isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((__, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : pacientes.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="py-10 text-center text-muted-foreground"
                    >
                      Nenhum paciente encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  pacientes.map((p) => (
                    <TableRow key={p.paciente_id}>
                      <TableCell className="font-mono text-xs">
                        {p.paciente_id}
                      </TableCell>
                      <TableCell className="font-medium">{p.nome}</TableCell>
                      <TableCell>{p.idade}</TableCell>
                      <TableCell>{p.genero}</TableCell>
                      <TableCell>{p.plano_saude}</TableCell>
                      <TableCell>
                        {p.telemetria_wearable?.bpm_medio ?? 0} bpm
                      </TableCell>
                      <TableCell>
                        {p.telemetria_wearable?.alerta_critico ? (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Crítico
                          </Badge>
                        ) : (
                          <Badge variant="success" className="gap-1">
                            <ShieldCheck className="h-3 w-3" />
                            Normal
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDetailId(p.paciente_id)}
                            aria-label="Ver detalhes"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(p)}
                            aria-label="Excluir"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Exibindo {showingRange}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!pageInfo || pageInfo.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </Button>
              <span className="text-xs text-muted-foreground">
                Página {pageInfo?.page ?? 1} de {pageInfo?.pages ?? 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!pageInfo || pageInfo.page >= pageInfo.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Próxima
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <PacienteFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <PacienteDetailDialog
        pacienteId={detailId}
        onOpenChange={(open) => !open && setDetailId(null)}
      />

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
            <DialogDescription>
              Esta ação removerá o paciente{" "}
              <strong>{deleteTarget?.nome}</strong> ({deleteTarget?.paciente_id}
              ) de forma permanente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.paciente_id)
              }
            >
              {deleteMutation.isPending ? "Excluindo..." : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

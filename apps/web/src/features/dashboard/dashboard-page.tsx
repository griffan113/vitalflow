import { useQuery } from "@tanstack/react-query";
import { Activity, AlertTriangle, Footprints, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getOverview } from "@/lib/api/dashboard";

interface KpiProps {
  title: string;
  value: string | number;
  hint?: string;
  icon: React.ElementType;
  tone?: "default" | "danger";
}

function Kpi({ title, value, hint, icon: Icon, tone = "default" }: KpiProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div
          className={
            tone === "danger"
              ? "rounded-full bg-destructive/10 p-2 text-destructive"
              : "rounded-full bg-primary/10 p-2 text-primary"
          }
        >
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: getOverview,
    refetchInterval: 30000,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Visão geral em tempo real da base de pacientes monitorados.
        </p>
      </div>

      {isError && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Não foi possível carregar os indicadores.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading || !data ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Kpi
              title="Total de pacientes"
              value={data.total.toLocaleString("pt-BR")}
              hint="Cadastrados na base"
              icon={Users}
            />
            <Kpi
              title="Alertas críticos ativos"
              value={data.alertas_criticos.toLocaleString("pt-BR")}
              hint="Telemetria com alerta_critico = true"
              icon={AlertTriangle}
              tone="danger"
            />
            <Kpi
              title="BPM médio"
              value={`${data.bpm_medio} bpm`}
              hint="Média da base"
              icon={Activity}
            />
            <Kpi
              title="Passos médios hoje"
              value={data.passos_medio.toLocaleString("pt-BR")}
              hint="Média da base"
              icon={Footprints}
            />
          </>
        )}
      </div>
    </div>
  );
}

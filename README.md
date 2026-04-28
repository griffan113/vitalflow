# VitalFlow

Plataforma de telemedicina e monitoramento de pacientes em tempo real. Este repositório é um monorepo com `apps/api` (Node.js + Express + Mongoose) e `apps/web` (React + TypeScript + Tailwind + shadcn/ui).

## Pré-requisitos

- Node.js 18+
- Acesso ao MongoDB Atlas (cluster informado no enunciado).

## Configuração

1. Instale as dependências na raiz (npm workspaces instala todas):
   ```bash
   npm install
   ```
2. Crie os arquivos `.env` a partir dos exemplos:
   ```bash
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```
3. Em `apps/api/.env`, defina sua `MONGODB_URI` apontando para o cluster Atlas com credenciais válidas (não faça commit de credenciais).

## Execução em desenvolvimento

Subir API e Frontend simultaneamente:

```bash
npm run dev
```

- API: http://localhost:4000
- Web: http://localhost:5173

Healthcheck: `GET http://localhost:4000/api/health`

## Endpoints principais

- `GET /api/dashboard/overview` — total, alertas críticos, BPM médio e passos médios.
- `GET /api/dashboard/filtros` — valores distintos de gênero e plano de saúde.
- `GET /api/pacientes` — listagem com `page`, `limit`, `search`, `genero`, `plano_saude`.
- `POST /api/pacientes` — cria paciente; `paciente_id` é gerado pela API (VF-XXX).
- `GET /api/pacientes/:id` — detalhe pelo `paciente_id`.
- `PATCH /api/pacientes/:id` — atualiza campos básicos.
- `POST /api/pacientes/:id/historico` — adiciona entrada ao histórico clínico.
- `PATCH /api/pacientes/:id/telemetria` — atualiza telemetria wearable.
- `DELETE /api/pacientes/:id` — remove paciente.

## Estrutura

```
apps/
  api/   # Express + Mongoose
  web/   # React + Vite + Tailwind + shadcn/ui
```

## Variáveis de ambiente

Backend (`apps/api/.env`):

- `PORT`, `NODE_ENV`
- `MONGODB_URI`, `MONGODB_DB_NAME`
- `CORS_ORIGIN`

Frontend (`apps/web/.env`):

- `VITE_API_URL`

## Build de produção

```bash
npm run build
```

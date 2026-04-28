import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Dados inválidos",
      issues: err.flatten().fieldErrors,
    });
  }

  const status =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: number }).status) || 500
      : 500;

  const message =
    err instanceof Error ? err.message : "Erro interno do servidor";

  if (status >= 500) {
    console.error("[error]", err);
  }

  res.status(status).json({ message });
}

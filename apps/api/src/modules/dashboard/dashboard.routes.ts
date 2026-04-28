import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import * as service from "./dashboard.service";

export const dashboardRouter = Router();

dashboardRouter.get(
  "/overview",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await service.getOverview());
    } catch (err) {
      next(err);
    }
  },
);

dashboardRouter.get(
  "/filtros",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await service.getDistinctValues());
    } catch (err) {
      next(err);
    }
  },
);

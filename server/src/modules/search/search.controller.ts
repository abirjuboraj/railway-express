import type { Request, Response } from "express";

import { listAllTrains, searchTrainsByRoute } from "./search.service.ts";

const searchTrains = async (req: Request, res: Response) => {
  const from = String(req.query.from ?? "").trim();
  const to = String(req.query.to ?? "").trim();

  if (Boolean(from) !== Boolean(to)) {
    res.status(400).send({
      error: { code: "VALIDATION_ERROR", message: "Provide both from and to, or neither." },
    });
    return;
  }

  const trains = from && to ? await searchTrainsByRoute(from, to) : await listAllTrains();
  res.send({ data: trains });
};

export default { searchTrains };

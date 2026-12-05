import type { Request, Response } from "express";

import { searchTrainsByRoute } from "./search.service.ts";

const searchTrains = async (req: Request, res: Response) => {
  const from = String(req.query.from ?? "");
  const to = String(req.query.to ?? "");

  if (!from.trim() || !to.trim()) {
    res.status(400).send({
      error: { code: "VALIDATION_ERROR", message: "from and to are required." },
    });
    return;
  }

  const trains = await searchTrainsByRoute(from, to);
  res.send({ data: trains });
};

export default { searchTrains };

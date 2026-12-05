import { Router } from "express";

import { findTrain } from "../train/train.service.ts";
import searchController from "./search.controller.ts";

const searchRouter = Router();

searchRouter.get("/trains", searchController.searchTrains);
searchRouter.get("/trains/:id", async (req, res) => {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const train = await findTrain(id);

  if (!train) {
    res.status(404).send({ error: { code: "NOT_FOUND", message: "Train not found." } });
    return;
  }

  res.send({ data: train });
});

export default searchRouter;

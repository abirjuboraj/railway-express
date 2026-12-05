import { Router } from "express";

import { requireAuth, requireRole } from "../session/session.middleware.ts";
import trainController from "./train.controller.ts";

const trainRouter = Router();

trainRouter.use(requireAuth, requireRole("Admin", "Operator"));

trainRouter.get("/", trainController.getAllTrains);
trainRouter.post("/", trainController.postTrain);
trainRouter.get("/:id", trainController.getTrainById);
trainRouter.patch("/:id", trainController.patchTrain);
trainRouter.patch("/:id/deactivate", trainController.deactivate);

export default trainRouter;

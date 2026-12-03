import { Router } from "express";

import { requireAuth } from "../session/session.middleware.ts";
import trainController from "./train.controller.ts";

const trainRouter = Router();

trainRouter.get("/", requireAuth, trainController.getAllTrains);

export default trainRouter;
import { Router } from "express";

import sessionController from "./session.controller.ts";
import { requireAuth } from "./session.middleware.ts";

const sessionRouter = Router();

sessionRouter.get("/", requireAuth, sessionController.getCurrentUser);

export default sessionRouter;

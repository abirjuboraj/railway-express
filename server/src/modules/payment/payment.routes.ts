import { Router } from "express";

import { requireAuth, requireRole } from "../session/session.middleware.ts";
import paymentController from "./payment.controller.ts";

const paymentRouter = Router();

paymentRouter.get("/", requireAuth, requireRole("Admin"), paymentController.getAllPayments);
paymentRouter.get("/success", paymentController.success);
paymentRouter.post("/success", paymentController.success);
paymentRouter.post("/init", requireAuth, paymentController.init);

export default paymentRouter;

import { Router } from "express";

import { requireAuth } from "../session/session.middleware.ts";
import bookingController from "./booking.controller.ts";

const bookingRouter = Router();

bookingRouter.use(requireAuth);
bookingRouter.post("/", bookingController.create);
bookingRouter.get("/:id", bookingController.getById);

export default bookingRouter;

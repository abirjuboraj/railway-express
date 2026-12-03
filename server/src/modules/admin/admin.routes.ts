import { Router } from "express";

import { requireAuth, requireRole } from "../session/session.middleware.ts";
import adminController from "./admin.controller.ts";

const adminRouter = Router();

adminRouter.use(requireAuth, requireRole("Admin"));

adminRouter.get("/", adminController.getUsers);
adminRouter.patch("/:userId", adminController.patchUser);

export default adminRouter;

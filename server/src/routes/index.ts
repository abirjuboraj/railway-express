import { Router } from "express";
import availabilityRouter from "../modules/availability/availability.route.ts";
import trainRouter from "../modules/train/train.routes.ts";
import paymentRouter from "../modules/payment/payment.routes.ts";

const router = Router();

router.use("/availability", availabilityRouter);
router.use("/trains", trainRouter);
router.use("/payments", paymentRouter);


export default router;
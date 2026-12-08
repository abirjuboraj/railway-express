import { Router } from "express";
import adminRouter from "../modules/admin/admin.routes.ts";
import bookingRouter from "../modules/booking/booking.routes.ts";
import availabilityRouter from "../modules/availability/availability.route.ts";
import paymentRouter from "../modules/payment/payment.routes.ts";
import searchRouter from "../modules/search/search.routes.ts";
import sessionRouter from "../modules/session/session.routes.ts";
import trainRouter from "../modules/train/train.routes.ts";

const router = Router();

router.use("/admin/users", adminRouter);
router.use("/availability", availabilityRouter);
router.use("/bookings", bookingRouter);
router.use("/trains", trainRouter);
router.use("/payments", paymentRouter);
router.use("/search", searchRouter);
router.use("/session", sessionRouter);


export default router;
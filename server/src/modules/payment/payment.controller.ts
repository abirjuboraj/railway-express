import type { Request, Response } from "express";

import paymentService, { PaymentServiceError } from "./payment.service.ts";

const getAllPayments = async (req: Request, res: Response) => {
  const payments = await paymentService.loadAllPayments();
  return res.send({ data: payments });
};

const init = async (req: Request, res: Response) => {
  const bookingId = String(req.body?.bookingId ?? "");
  const userId = String(req.auth?.user._id ?? "");

  if (!bookingId) {
    res.status(400).send({ error: { code: "VALIDATION_ERROR", message: "bookingId is required." } });
    return;
  }

  try {
    const result = await paymentService.initPayment(bookingId, userId);
    res.send({ data: { gatewayUrl: result.gatewayUrl } });
  } catch (error) {
    if (error instanceof Error && error.message === "BOOKING_NOT_FOUND") {
      res.status(404).send({ error: { code: "NOT_FOUND", message: "Booking not found." } });
      return;
    }
    throw error;
  }
};

/**
 * Public browser return from SSLCOMMERZ. The backend validates the payment,
 * updates the booking and then redirects the browser to the result page.
 */
const success = async (req: Request, res: Response) => {
  const field = (name: string) => String(req.body?.[name] ?? req.query[name] ?? "");
  const valId = field("val_id");
  const transactionId = field("tran_id");
  const bankTranId = field("bank_tran_id");
  const amount = Number(field("amount"));
  const status = field("status");
  const clientUrl = process.env.CLIENT_URL ?? "http://localhost:3000";
  const bookingRef = encodeURIComponent(transactionId);

  try {
    const result = await paymentService.validateAndConfirmPayment({ valId, transactionId, bankTranId, amount, status });
    res.redirect(
      302,
      `${clientUrl}/payment/success?bookingId=${encodeURIComponent(result.bookingId)}&bank_tran_id=${encodeURIComponent(result.bankTranId)}`
    );
  } catch (error) {
    if (error instanceof PaymentServiceError) {
      res.redirect(302, `${clientUrl}/payment/fail?bookingId=${bookingRef}&reason=${error.code}`);
      return;
    }
    throw error;
  }
};

export default {
  getAllPayments,
  init,
  success,
};

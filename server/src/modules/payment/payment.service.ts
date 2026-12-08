import { randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import SSLCommerzPayment from "sslcommerz-lts";

import { client } from "../../config/db.ts";
import { bookingCollection } from "../booking/booking.model.ts";
import { paymentsCollection, type IPayment } from "./payment.model.ts";

export type GatewaySuccessInput = {
  valId: string;
  transactionId: string;
  bankTranId: string;
  amount: number;
  status: string;
};

export class PaymentServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const idFilter = (id: string) => {
  const objectId = ObjectId.isValid(id) ? new ObjectId(id) : null;
  return objectId ? { _id: { $in: [objectId, id] } } : { _id: id };
};

const createSslcz = () =>
  new SSLCommerzPayment(
    process.env.SSLCOMMERZ_STORE_ID,
    process.env.SSLCOMMERZ_STORE_PASS,
    process.env.SSLCOMMERZ_STORE_IS_LIVE === "true"
  );

const loadAllPayments = async (): Promise<IPayment[]> => {
  return paymentsCollection.find({}).sort({ createdAt: -1 }).toArray();
};

export const initPayment = async (bookingId: string, userId: string) => {
  const booking = await bookingCollection.findOne(idFilter(bookingId));

  if (!booking || booking.userId !== userId) {
    throw new Error("BOOKING_NOT_FOUND");
  }

  const clientUrl = process.env.CLIENT_URL ?? "http://localhost:3000";
  const apiBase = process.env.API_BASE_URL ?? "http://localhost:5000/api/v1";
  const traveller = booking.travellers[0];
  const bookingRef = encodeURIComponent(String(booking._id));

  const data = {
    total_amount: booking.totalBDT,
    currency: "BDT",
    tran_id: String(booking._id),
    success_url: `${apiBase}/payments/success`,
    fail_url: `${clientUrl}/payment/fail?bookingId=${bookingRef}`,
    cancel_url: `${clientUrl}/payment/cancel?bookingId=${bookingRef}`,
    ipn_url: `${apiBase}/payments/ipn`,
    shipping_method: "Courier",
    product_name: booking.trainName,
    product_category: "Railway Ticket",
    product_profile: "general",
    cus_name: traveller?.fullName ?? "Passenger",
    cus_email: booking.contactEmail,
    cus_add1: "Dhaka",
    cus_add2: "Dhaka",
    cus_city: "Dhaka",
    cus_state: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: booking.contactPhone,
    cus_fax: booking.contactPhone,
    ship_name: traveller?.fullName ?? "Passenger",
    ship_add1: "Dhaka",
    ship_add2: "Dhaka",
    ship_city: "Dhaka",
    ship_state: "Dhaka",
    ship_postcode: "1000",
    ship_country: "Bangladesh",
  };

  const response = await createSslcz().init(data);
  return { gatewayUrl: response.GatewayPageURL ?? null, response };
};

/**
 * Validates the gateway response with SSLCOMMERZ before writing anything.
 * The provider call stays outside the MongoDB transaction.
 */
export const validateAndConfirmPayment = async (input: GatewaySuccessInput) => {
  if (!input.valId || !input.transactionId) {
    throw new PaymentServiceError(400, "VALIDATION_ERROR", "val_id and tran_id are required.");
  }

  const booking = await bookingCollection.findOne(idFilter(input.transactionId));
  if (!booking) throw new PaymentServiceError(404, "NOT_FOUND", "Booking not found.");

  const existing = await paymentsCollection.findOne({
    $or: [{ merchantTranId: input.transactionId }, { transactionId: input.transactionId }],
  });
  if (existing) {
    return {
      bookingId: String(booking._id),
      bankTranId: String(existing.transactionId ?? ""),
      payment: existing,
      replay: true,
    };
  }

  if (booking.status === "CONFIRMED") {
    const payment = await paymentsCollection.findOne({ bookingId: String(booking._id) });
    if (payment) {
      return {
        bookingId: String(booking._id),
        bankTranId: String(payment.transactionId ?? ""),
        payment,
        replay: true,
      };
    }
  }

  if (booking.status !== "HELD") {
    throw new PaymentServiceError(409, "CONFLICT", "Booking is not awaiting payment.");
  }

  let validation: Record<string, unknown>;
  try {
    validation = await createSslcz().validate({ val_id: input.valId });
  } catch {
    throw new PaymentServiceError(502, "VALIDATION_UNAVAILABLE", "Could not reach SSLCOMMERZ validation.");
  }

  const providerStatus = String(validation.status ?? "").toUpperCase();
  const providerTranId = String(validation.tran_id ?? "");
  const providerValId = String(validation.val_id ?? "");
  const providerAmount = Number(validation.amount);
  const providerCurrency = String(validation.currency ?? "BDT").toUpperCase();
  const providerBankTranId = String(validation.bank_tran_id ?? "");
  const bankTranId = providerBankTranId || input.bankTranId;
  const queryStatus = input.status.toUpperCase();

  if (queryStatus && !["VALID", "SUCCESS"].includes(queryStatus)) {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "SSLCOMMERZ did not report success.");
  }

  if (providerStatus !== "VALID" || providerValId !== input.valId) {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "SSLCOMMERZ validation failed.");
  }

  if (providerTranId !== input.transactionId) {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "Transaction ID does not match the booking.");
  }

  if (!bankTranId) {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "SSLCOMMERZ bank transaction ID is missing.");
  }

  if (input.bankTranId && providerBankTranId && input.bankTranId !== providerBankTranId) {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "Bank transaction ID does not match SSLCOMMERZ.");
  }

  if (!Number.isFinite(providerAmount) || providerAmount !== booking.totalBDT) {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "Provider amount does not match the booking total.");
  }

  if (!Number.isFinite(input.amount) || input.amount !== booking.totalBDT) {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "Return amount does not match the booking total.");
  }

  if (providerCurrency !== "BDT") {
    throw new PaymentServiceError(422, "PAYMENT_FAILED", "Unsupported payment currency.");
  }

  const session = client.startSession();
  try {
    let result: { bookingId: string; bankTranId: string; payment: IPayment; replay: boolean } | null = null;

    await session.withTransaction(async () => {
      const now = new Date();
      const reference = randomBytes(3).toString("hex").toUpperCase();

      const payment: IPayment = {
        bookingId: String(booking._id),
        bookingReference: reference,
        amountBDT: providerAmount,
        provider: "SSLCOMMERZ",
        environment: "sandbox",
        status: "SUCCESS",
        transactionId: bankTranId,
        merchantTranId: input.transactionId,
        idempotencyKey: input.transactionId,
        rawResponseSummary: {
          result: providerStatus,
          verification: "redirect_validation",
          valId: input.valId,
          bankTranId,
        },
        createdAt: now,
        updatedAt: now,
      };

      const inserted = await paymentsCollection.insertOne(payment, { session });
      payment._id = inserted.insertedId;

      await bookingCollection.updateOne(
        idFilter(input.transactionId),
        {
          $set: {
            status: "CONFIRMED",
            reference,
            paymentId: String(inserted.insertedId),
            confirmedAt: now,
          },
        },
        { session }
      );

      result = { bookingId: String(booking._id), bankTranId, payment, replay: false };
    });

    if (!result) throw new Error("Confirmation failed.");
    return result;
  } finally {
    await session.endSession();
  }
};

export default {
  loadAllPayments,
  initPayment,
  validateAndConfirmPayment,
};

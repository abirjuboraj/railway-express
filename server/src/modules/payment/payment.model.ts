import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type PaymentProvider = "SSLCOMMERZ";

export type PaymentEnvironment = "sandbox";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED";

export interface IRawResponseSummary {
  result?: string;
  verification?: string;
  valId?: string;
  bankTranId?: string;
}

export interface IPayment {
  _id?: ObjectId;
  bookingId: ObjectId | string;
  bookingReference?: string;
  amountBDT: number;
  provider: PaymentProvider;
  environment: PaymentEnvironment;
  status: PaymentStatus;
  transactionId?: string;
  merchantTranId?: string;
  idempotencyKey: string;
  failureReason?: string | null;
  rawResponseSummary?: IRawResponseSummary | null;
  createdAt: Date;
  updatedAt: Date;
}


export const paymentsCollection = db.collection<IPayment>("payments");
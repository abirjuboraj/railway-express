import { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";

export type BookingStatus = "HELD" | "CONFIRMED" | "EXPIRED";

export type TravellerInput = {
  fullName: string;
  age: number;
  gender: string;
  idNumber?: string;
};

export type CreateBookingInput = {
  trainId: string;
  quantity: number;
  travellers: TravellerInput[];
  contactEmail: string;
  contactPhone: string;
};

export interface IBooking {
  _id?: ObjectId | string;
  userId: string;
  trainId: string;
  trainNumber: string;
  trainName: string;
  status: BookingStatus;
  quantity: number;
  farePerTicketBDT: number;
  totalBDT: number;
  travellers: TravellerInput[];
  contactEmail: string;
  contactPhone: string;
  idempotencyKey: string;
  expiresAt: Date;
  reference?: string;
  paymentId?: string;
  confirmedAt?: Date;
  createdAt: Date;
}

export const bookingCollection = db.collection<IBooking>("bookings");

bookingCollection
  .createIndex({ idempotencyKey: 1 }, { unique: true })
  .catch(() => undefined);

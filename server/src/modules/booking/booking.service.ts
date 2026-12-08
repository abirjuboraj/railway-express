import { ObjectId } from "mongodb";

import { bookingCollection, type CreateBookingInput, type IBooking } from "./booking.model.ts";
import { findTrain } from "../train/train.service.ts";

export class BookingServiceError extends Error {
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

export const findBookingById = async (id: string, userId: string): Promise<IBooking | null> => {
  const booking = await bookingCollection.findOne(idFilter(id));
  if (!booking || booking.userId !== userId) return null;
  return booking;
};

export const createBooking = async (
  input: CreateBookingInput,
  userId: string,
  idempotencyKey: string
): Promise<{ booking: IBooking; replay: boolean }> => {
  const existing = await bookingCollection.findOne({ idempotencyKey });
  if (existing) return { booking: existing, replay: true };

  const train = await findTrain(input.trainId);
  if (!train) {
    throw new BookingServiceError(404, "NOT_FOUND", "Train not found.");
  }

  const now = new Date();
  const booking: IBooking = {
    userId,
    trainId: input.trainId,
    trainNumber: train.trainNumber,
    trainName: train.name,
    status: "HELD",
    quantity: input.quantity,
    farePerTicketBDT: train.fareBDT,
    totalBDT: train.fareBDT * input.quantity,
    travellers: input.travellers,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone,
    idempotencyKey,
    expiresAt: new Date(now.getTime() + 30_000),
    createdAt: now,
  };

  await bookingCollection.insertOne(booking);
  return { booking, replay: false };
};

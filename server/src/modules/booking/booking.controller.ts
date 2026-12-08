import type { Request, Response } from "express";

import { BookingServiceError, createBooking, findBookingById } from "./booking.service.ts";
import type { CreateBookingInput, TravellerInput } from "./booking.model.ts";

function validate(body: Partial<CreateBookingInput>): { ok: true; value: CreateBookingInput } | { ok: false; message: string } {
  if (!body.trainId) return { ok: false, message: "trainId is required." };
  if (!Number.isFinite(Number(body.quantity)) || Number(body.quantity) < 1) {
    return { ok: false, message: "quantity must be at least 1." };
  }

  const travellers = body.travellers;
  if (!Array.isArray(travellers) || travellers.length !== Number(body.quantity)) {
    return { ok: false, message: "travellers must match quantity." };
  }

  const cleanTravellers: TravellerInput[] = [];
  for (const traveller of travellers) {
    if (!traveller.fullName?.trim()) return { ok: false, message: "Each traveller needs a full name." };
    const age = Number(traveller.age);
    if (!Number.isFinite(age) || age < 1 || age > 120) return { ok: false, message: "Traveller age must be 1–120." };
    cleanTravellers.push({
      fullName: traveller.fullName.trim(),
      age,
      gender: traveller.gender || "Male",
      idNumber: traveller.idNumber?.trim() || undefined,
    });
  }

  if (!body.contactEmail?.trim()) return { ok: false, message: "contactEmail is required." };
  if (!body.contactPhone?.trim()) return { ok: false, message: "contactPhone is required." };

  return {
    ok: true,
    value: {
      trainId: String(body.trainId),
      quantity: Number(body.quantity),
      travellers: cleanTravellers,
      contactEmail: body.contactEmail.trim(),
      contactPhone: body.contactPhone.trim(),
    },
  };
}

const create = async (req: Request, res: Response) => {
  const keyHeader = req.headers["idempotency-key"];
  const idempotencyKey = Array.isArray(keyHeader) ? keyHeader[0] : keyHeader;
  if (!idempotencyKey) {
    res.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Idempotency-Key header is required." } });
    return;
  }

  const result = validate(req.body ?? {});
  if (!result.ok) {
    res.status(400).send({ error: { code: "VALIDATION_ERROR", message: result.message } });
    return;
  }

  try {
    const userId = String(req.auth?.user._id ?? "");
    const saved = await createBooking(result.value, userId, idempotencyKey);
    if (saved.replay) res.setHeader("X-Idempotent-Replay", "true");
    res.status(201).send({ data: saved.booking });
  } catch (error) {
    if (error instanceof BookingServiceError) {
      res.status(error.status).send({ error: { code: error.code, message: error.message } });
      return;
    }
    throw error;
  }
};

const getById = async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const userId = String(req.auth?.user._id ?? "");
  const booking = await findBookingById(id, userId);

  if (!booking) {
    res.status(404).send({ error: { code: "NOT_FOUND", message: "Booking not found." } });
    return;
  }

  res.send({ data: booking });
};

export default { create, getById };

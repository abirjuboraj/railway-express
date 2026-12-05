import type { Request, Response } from "express";

import {
  deactivateTrain,
  findTrain,
  loadTrainsForUser,
  createTrain,
  TrainServiceError,
  updateTrain,
} from "./train.service.ts";
import type { CreateTrainInput, ITrain } from "./train.model.ts";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const TYPES = ["Express", "Local", "Other"];

function validate(body: Partial<CreateTrainInput>): { ok: true; value: CreateTrainInput } | { ok: false; message: string } {
  const required: (keyof CreateTrainInput)[] = [
    "trainNumber",
    "name",
    "type",
    "origin",
    "destination",
    "departureTime",
    "arrivalTime",
    "fareBDT",
  ];

  for (const field of required) {
    if (body[field] === undefined || body[field] === null || body[field] === "") {
      return { ok: false, message: `${field} is required.` };
    }
  }

  if (!TYPES.includes(String(body.type))) {
    return { ok: false, message: "type must be Express, Local or Other." };
  }

  if (!TIME_PATTERN.test(String(body.departureTime)) || !TIME_PATTERN.test(String(body.arrivalTime))) {
    return { ok: false, message: "Times must use HH:mm." };
  }

  if (body.origin === body.destination) {
    return { ok: false, message: "origin and destination must differ." };
  }

  if (!Number.isFinite(Number(body.fareBDT)) || Number(body.fareBDT) <= 0) {
    return { ok: false, message: "fareBDT must be greater than 0." };
  }

  return {
    ok: true,
    value: {
      trainNumber: String(body.trainNumber).trim(),
      name: String(body.name).trim(),
      type: String(body.type),
      origin: String(body.origin).trim(),
      destination: String(body.destination).trim(),
      departureTime: String(body.departureTime),
      arrivalTime: String(body.arrivalTime),
      fareBDT: Number(body.fareBDT),
    },
  };
}

function context(req: Request) {
  return {
    userId: String(req.auth?.user._id ?? ""),
    role: String(req.auth?.user.role ?? "Passenger"),
  };
}

function canManage(train: ITrain, userId: string, role: string) {
  return role === "Admin" || String(train.createdBy ?? "") === userId;
}

function sendServiceError(res: Response, error: unknown) {
  if (error instanceof TrainServiceError) {
    res.status(error.status).send({ error: { code: error.code, message: error.message } });
    return true;
  }
  return false;
}

const getAllTrains = async (req: Request, res: Response) => {
  const { userId, role } = context(req);
  const trains = await loadTrainsForUser(userId, role);
  res.send({ data: trains });
};

const getTrainById = async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const { userId, role } = context(req);
  const train = await findTrain(id);

  if (!train) {
    res.status(404).send({ error: { code: "NOT_FOUND", message: "Train not found." } });
    return;
  }

  if (!canManage(train, userId, role)) {
    res.status(403).send({ error: { code: "FORBIDDEN", message: "You do not own this train." } });
    return;
  }

  res.send({ data: train });
};

const postTrain = async (req: Request, res: Response) => {
  const result = validate(req.body ?? {});
  if (!result.ok) {
    res.status(400).send({ error: { code: "VALIDATION_ERROR", message: result.message } });
    return;
  }

  try {
    const train = await createTrain(result.value, context(req).userId);
    res.status(201).send({ data: train });
  } catch (error) {
    if (!sendServiceError(res, error)) throw error;
  }
};

const patchTrain = async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const { userId, role } = context(req);
  const existing = await findTrain(id);

  if (!existing) {
    res.status(404).send({ error: { code: "NOT_FOUND", message: "Train not found." } });
    return;
  }

  if (!canManage(existing, userId, role)) {
    res.status(403).send({ error: { code: "FORBIDDEN", message: "You do not own this train." } });
    return;
  }

  const result = validate(req.body ?? {});
  if (!result.ok) {
    res.status(400).send({ error: { code: "VALIDATION_ERROR", message: result.message } });
    return;
  }

  try {
    const train = await updateTrain(id, result.value);
    res.send({ data: train });
  } catch (error) {
    if (!sendServiceError(res, error)) throw error;
  }
};

const deactivate = async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const { userId, role } = context(req);
  const existing = await findTrain(id);

  if (!existing) {
    res.status(404).send({ error: { code: "NOT_FOUND", message: "Train not found." } });
    return;
  }

  if (!canManage(existing, userId, role)) {
    res.status(403).send({ error: { code: "FORBIDDEN", message: "You do not own this train." } });
    return;
  }

  const train = await deactivateTrain(id);
  res.send({ data: train });
};

export default {
  getAllTrains,
  getTrainById,
  postTrain,
  patchTrain,
  deactivate,
};

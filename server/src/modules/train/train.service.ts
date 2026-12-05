import { ObjectId } from "mongodb";

import { trainCollection, type CreateTrainInput, type ITrain } from "./train.model.ts";

export class TrainServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const toObjectId = (id: string): ObjectId | null => (ObjectId.isValid(id) ? new ObjectId(id) : null);

const idFilter = (id: string) => {
  const objectId = toObjectId(id);
  return objectId ? { _id: { $in: [objectId, id] } } : { _id: id };
};

export const loadAllTrains = async (): Promise<ITrain[]> => {
  return trainCollection.find({}).sort({ createdAt: 1 }).toArray();
};

export const loadTrainsForUser = async (userId: string, role: string): Promise<ITrain[]> => {
  if (role === "Admin") return loadAllTrains();
  return trainCollection.find({ createdBy: userId }).sort({ createdAt: 1 }).toArray();
};

export const findTrain = async (id: string): Promise<ITrain | null> => {
  return trainCollection.findOne(idFilter(id));
};

export const createTrain = async (input: CreateTrainInput, ownerId: string): Promise<ITrain> => {
  const duplicate = await trainCollection.findOne({ trainNumber: input.trainNumber });

  if (duplicate) {
    throw new TrainServiceError(409, "CONFLICT", "A train with this number already exists.");
  }

  const now = new Date();
  const train: ITrain = {
    ...input,
    isActive: true,
    createdBy: ownerId,
    createdAt: now,
    updatedAt: now,
  };

  const result = await trainCollection.insertOne(train);
  return { ...train, _id: result.insertedId };
};

export const updateTrain = async (id: string, input: CreateTrainInput): Promise<ITrain | null> => {
  const ids: Array<string | ObjectId> = [id];
  const objectId = toObjectId(id);
  if (objectId) ids.unshift(objectId);

  const duplicate = await trainCollection.findOne({
    trainNumber: input.trainNumber,
    _id: { $nin: ids },
  });
  if (duplicate) {
    throw new TrainServiceError(409, "CONFLICT", "A train with this number already exists.");
  }

  return trainCollection.findOneAndUpdate(
    idFilter(id),
    { $set: { ...input, updatedAt: new Date() } },
    { returnDocument: "after" }
  );
};

export const deactivateTrain = async (id: string): Promise<ITrain | null> => {
  return trainCollection.findOneAndUpdate(
    idFilter(id),
    { $set: { isActive: false, updatedAt: new Date() } },
    { returnDocument: "after" }
  );
};

export default {
  loadAllTrains,
  loadTrainsForUser,
  findTrain,
  createTrain,
  updateTrain,
  deactivateTrain,
};

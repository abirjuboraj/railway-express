import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface ITrain {
  _id?: string | ObjectId;
  trainNumber: string;
  name: string;
  type: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fareBDT: number;
  isActive: boolean;
  createdBy?: string | ObjectId;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type CreateTrainInput = Pick<
  ITrain,
  "trainNumber" | "name" | "type" | "origin" | "destination" | "departureTime" | "arrivalTime" | "fareBDT"
>;

export const trainCollection = db.collection<ITrain>("trains");

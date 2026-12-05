import { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";

export interface ISession {
  _id?: ObjectId | string;
  token: string;
  userId: ObjectId | string;
  expiresAt: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface IUser {
  _id?: ObjectId | string;
  name: string;
  email: string;
  emailVerified?: boolean;
  role?: "Passenger" | "Operator" | "Admin" | string;
  isActive?: boolean;
  phone?: string;
  age?: number;
  gender?: "Male" | "Female" | "Other";
  idNumber?: string;
}

export const sessionCollection = db.collection<ISession>("session");
export const userCollection = db.collection<IUser>("user");

import { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";
import { userCollection, type IUser } from "./admin.model.ts";

export const ROLES = ["Passenger", "Operator", "Admin"] as const;
export type Role = (typeof ROLES)[number];

const auditCollection = db.collection("audit_logs");

export const listUsers = async (): Promise<IUser[]> => {
  return userCollection.find({}).sort({ createdAt: -1 }).toArray();
};

export const updateUserRole = async (userId: string, role: Role): Promise<IUser | null> => {
  if (!ObjectId.isValid(userId)) return null;

  const updated = await userCollection.findOneAndUpdate(
    { _id: new ObjectId(userId) },
    { $set: { role, updatedAt: new Date() } },
    { returnDocument: "after" }
  );

  if (!updated) return null;

  await auditCollection.insertOne({
    actorUserId: updated._id,
    actorRole: "Admin",
    action: "ROLE_CHANGED",
    targetType: "user",
    targetId: updated._id?.toString() ?? userId,
    metadata: { newRole: role },
    createdAt: new Date(),
  });

  return updated;
};

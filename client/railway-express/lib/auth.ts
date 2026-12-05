import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
const dbName = process.env.DB_NAME ?? "railway_express";

const client = new MongoClient(uri);
const db = client.db(dbName);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: process.env.BETTER_AUTH_SECRET ?? "dev-only-placeholder-secret-change-me",
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["Passenger", "Operator", "Admin"],
        required: false,
        defaultValue: "Passenger",
        input: false,
        returned: true,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
        returned: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
        returned: true,
      },
      age: {
        type: "number",
        required: false,
        input: true,
        returned: true,
      },
      gender: {
        type: ["Male", "Female", "Other"],
        required: false,
        input: true,
        returned: true,
      },
      idNumber: {
        type: "string",
        required: false,
        input: true,
        returned: true,
      },
    },
  },
});

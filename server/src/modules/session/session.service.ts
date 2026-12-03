import { createHmac, timingSafeEqual } from "node:crypto";
import type { Request } from "express";

import { sessionCollection, userCollection, type ISession, type IUser } from "./session.model.ts";

export const SESSION_COOKIE_NAME = "better-auth.session_token";

export type AuthContext = {
  session: ISession;
  user: IUser;
};

export function readCookie(req: Request, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;

  for (const part of header.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) {
      return decodeURIComponent(value.join("="));
    }
  }

  return null;
}

function signaturesMatch(token: string, signature: string): boolean {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) return false;

  const expected = createHmac("sha256", secret).update(token).digest("base64");
  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(signature);

  if (expectedBuffer.length !== receivedBuffer.length) return false;
  return timingSafeEqual(expectedBuffer, receivedBuffer);
}

function extractToken(cookieValue: string): string | null {
  const separator = cookieValue.lastIndexOf(".");
  if (separator === -1) return cookieValue;

  const token = cookieValue.slice(0, separator);
  const signature = cookieValue.slice(separator + 1);

  return signaturesMatch(token, signature) ? token : null;
}

export const getSessionFromRequest = async (req: Request): Promise<AuthContext | null> => {
  const cookieValue = readCookie(req, SESSION_COOKIE_NAME);
  if (!cookieValue) return null;

  const token = extractToken(cookieValue);
  if (!token) return null;

  const session = await sessionCollection.findOne({ token });
  if (!session) return null;

  if (new Date(session.expiresAt).getTime() <= Date.now()) return null;

  const user = await userCollection.findOne({ _id: session.userId as IUser["_id"] });
  if (!user || user.isActive === false) return null;

  return { session, user };
};

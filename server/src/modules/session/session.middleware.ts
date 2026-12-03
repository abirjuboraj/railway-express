import type { NextFunction, Request, Response } from "express";

import { getSessionFromRequest, type AuthContext } from "./session.service.ts";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const context = await getSessionFromRequest(req);

    if (!context) {
      res.status(401).send({
        error: {
          code: "UNAUTHENTICATED",
          message: "Sign in required.",
        },
      });
      return;
    }

    req.auth = context;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (...allowed: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = String(req.auth?.user.role ?? "Passenger");

    if (!allowed.includes(role)) {
      res.status(403).send({
        error: {
          code: "FORBIDDEN",
          message: "You do not have access to this resource.",
        },
      });
      return;
    }

    next();
  };
};

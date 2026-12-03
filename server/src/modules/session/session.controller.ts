import type { Request, Response } from "express";

const getCurrentUser = (req: Request, res: Response) => {
  if (!req.auth) {
    res.status(401).send({
      error: {
        code: "UNAUTHENTICATED",
        message: "Sign in required.",
      },
    });
    return;
  }

  const { user, session } = req.auth;

  res.send({
    data: {
      user: {
        id: user._id?.toString(),
        name: user.name,
        email: user.email,
        role: user.role ?? "Passenger",
        isActive: user.isActive ?? true,
      },
      session: {
        expiresAt: session.expiresAt,
      },
    },
  });
};

export default {
  getCurrentUser,
};

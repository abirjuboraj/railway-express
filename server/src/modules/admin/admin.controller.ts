import type { Request, Response } from "express";

import { listUsers, ROLES, updateUserRole, type Role } from "./admin.service.ts";

const getUsers = async (_req: Request, res: Response) => {
  const users = await listUsers();
  res.send({ data: users });
};

const patchUser = async (req: Request, res: Response) => {
  const rawUserId = req.params.userId;
  const userId = Array.isArray(rawUserId) ? rawUserId[0] : rawUserId;
  const { role } = req.body ?? {};

  if (!ROLES.includes(role)) {
    res.status(400).send({
      error: { code: "VALIDATION_ERROR", message: "Role must be Passenger, Operator or Admin." },
    });
    return;
  }

  const user = await updateUserRole(userId, role as Role);

  if (!user) {
    res.status(404).send({ error: { code: "NOT_FOUND", message: "User not found." } });
    return;
  }

  res.send({ data: user });
};

export default { getUsers, patchUser };

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/appError.js";
import { JwtPayloadUser, UserRole } from "../types/express.js";

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next(new AppError(401, "Unauthorized: missing token"));
  }

  const token = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : authHeader.trim();

  if (!token) {
    return next(new AppError(401, "Unauthorized: missing token"));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as Partial<JwtPayloadUser>;
    if (
      !decoded.id ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      return next(new AppError(401, "Unauthorized: invalid token payload"));
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    next(new AppError(401, "Unauthorized: invalid or expired token"));
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, "Unauthorized: authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, "Forbidden: insufficient permissions"));
    }

    next();
  };
}

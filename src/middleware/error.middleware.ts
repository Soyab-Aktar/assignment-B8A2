import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError.js";

export function notFoundHandler(
  _req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new AppError(404, "Route not found"));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
    return;
  }

  const pgCode = (err as { code?: string })?.code;
  if (pgCode === "23505") {
    res.status(409).json({
      success: false,
      message: "Resource already exists",
    });
    return;
  }

  if (pgCode === "23503" || pgCode === "23514" || pgCode === "22P02") {
    res.status(400).json({
      success: false,
      message: "Invalid request data",
    });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
}

import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../utils/appError.js";

export const idParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, "Invalid ID parameter"),
});

export function validate(schemas: {
  body?: z.ZodType;
  params?: z.ZodType;
  query?: z.ZodType;
}) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const sources = ["params", "query", "body"] as const;

    for (const source of sources) {
      const schema = schemas[source];
      if (!schema) continue;

      const result = schema.safeParse(req[source] ?? {});
      if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
          field: issue.path.join(".") || source,
          message: issue.message,
        }));
        return next(new AppError(400, "Validation Error", errors));
      }

      if (source === "body") {
        req.body = result.data;
      }
    }

    next();
  };
}

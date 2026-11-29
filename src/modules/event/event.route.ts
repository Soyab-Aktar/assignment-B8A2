import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { idParamSchema, validate } from "../../middleware/validate.middleware";
import { createEventSchema, listEventsQuerySchema } from "./event.schema";
import { eventController } from "./event.controller";

export const eventRouter = Router();

eventRouter.post(
  '/',
  authenticate,
  authorize('organizer'),
  validate({ body: createEventSchema }),
  eventController.createEvent,
);

eventRouter.get(
  '/',
  validate({ query: listEventsQuerySchema }),
  eventController.getAllEvents,
);

eventRouter.get(
  '/:id',
  validate({ params: idParamSchema }),
  eventController.getEventById,
);
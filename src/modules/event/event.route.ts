import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { idParamSchema, validate } from "../../middleware/validate.middleware";
import { createEventSchema, listEventsQuerySchema, updateEventSchema } from "./event.schema";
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

eventRouter.patch(
  '/:id',
  authenticate,
  authorize('organizer'),
  validate({ params: idParamSchema, body: updateEventSchema }),
  eventController.updateEvent,
);

eventRouter.delete(
  '/:id',
  authenticate,
  authorize('organizer'),
  validate({ params: idParamSchema }),
  eventController.deleteEvent,
);
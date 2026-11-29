import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createBookingSchema } from "./booking.schema";
import { bookingController } from "./booking.controller";

export const bookingRouter = Router();

bookingRouter.post(
  '/',
  authenticate,
  authorize('attendee', 'organizer'),
  validate({ body: createBookingSchema }),
  bookingController.bookTickets,
);

bookingRouter.get('/', authenticate, bookingController.getUserBookings);
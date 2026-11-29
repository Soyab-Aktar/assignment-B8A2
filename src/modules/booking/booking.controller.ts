import { Request, Response } from "express";
import { bookingService } from "./booking.service";
import { CreateBookingInput } from "./booking.schema";

const bookTickets = async (req: Request, res: Response): Promise<void> => {
  const result = await bookingService.bookTickets(req.user!.id, req.body as CreateBookingInput);
  res.status(201).json({
    success: true,
    message: 'Tickets booked successfully',
    data: result,
  })
}

export const bookingController = {
  bookTickets,
}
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

const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  const result = await bookingService.getUserBookings(req.user!.id);
  res.status(200).json({
    success: true,
    message: 'Bookings retrieved successfully',
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  const result = await bookingService.cancelBooking(Number(req.params.id), req.user!.id);
  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully',
    data: result,
  })
}

export const bookingController = {
  bookTickets, getUserBookings, cancelBooking
}
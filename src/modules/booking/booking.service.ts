import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import { CreateBookingInput } from "./booking.schema";

const bookTickets = async (userId: number, payload: CreateBookingInput) => {
  const { event_id, tickets_booked } = payload;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const eventRes = await client.query(
      'SELECT id, organizer_id, date, available_seats, price FROM events WHERE id = $1 FOR UPDATE',
      [event_id],
    );

    const event = eventRes.rows[0];
    if (!event) {
      throw new AppError(404, 'Event not found');
    }
    if (event.organizer_id === userId) {
      throw new AppError(403, 'Organizers cannot book tickets for their own events');
    }
    if (new Date(event.date) <= new Date()) {
      throw new AppError(400, 'Cannot book tickets for an event that has already passed');
    }
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, 'Insufficient available seats for this event');
    }

    const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [tickets_booked, event.id],
    );

    const bookingRes = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [event.id, userId, tickets_booked, totalPrice],
    );

    await client.query('COMMIT');
    return bookingRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const bookingService = {
  bookTickets,
}
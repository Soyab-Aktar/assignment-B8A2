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

const getUserBookings = async (userId: number) => {
  const result = await pool.query(`SELECT
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id AS event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [userId],);

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
}

const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const bookingRes = await client.query(
      'SELECT * FROM bookings WHERE id = $1 FOR UPDATE',
      [bookingId],
    );

    const booking = bookingRes.rows[0];
    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }
    if (booking.attendee_id !== userId) {
      throw new AppError(403, 'Forbidden: you do not own this booking');
    }
    if (booking.status === 'cancelled') {
      throw new AppError(409, 'Booking is already cancelled');
    }

    const eventRes = await client.query('SELECT date FROM events WHERE id = $1', [
      booking.event_id,
    ]);
    const event = eventRes.rows[0];
    if (!event || new Date(event.date) <= new Date()) {
      throw new AppError(400, 'Cannot cancel booking after the event has started');
    }

    const updatedRes = await client.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query('COMMIT');
    return updatedRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const bookingService = {
  bookTickets, getUserBookings, cancelBooking,
}
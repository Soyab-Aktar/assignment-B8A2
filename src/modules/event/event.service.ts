import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import { CreateEventInput, UpdateEventInput } from "./event.schema";

const createEvent = async (organizerId: number, payload: CreateEventInput) => {
  const { title, description, category, date, location, total_seats, price } = payload;

  const result = await pool.query(`INSERT INTO events (
       title, description, category, date, location,
       total_seats, available_seats, price, organizer_id
     )
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`, [title, description, category, new Date(date).toISOString(), location, total_seats, price, organizerId]);

  return result.rows[0];
}

const getAllEvents = async (search?: string) => {
  const trimmed = search?.trim();
  if (trimmed) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC, id DESC`,
      [`%${trimmed}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    'SELECT * FROM events ORDER BY created_at DESC, id DESC',
  );
  return result.rows;
};

const getEventById = async (eventId: number) => {
  const result = await pool.query(
    `SELECT
       e.*,
       u.id AS org_id, u.name AS org_name, u.email AS org_email
     FROM events e
     INNER JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [eventId],
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, 'Event not found');
  }

  const { org_id, org_name, org_email, ...event } = row;
  return {
    ...event,
    organizer: {
      id: org_id,
      name: org_name,
      email: org_email,
    },
  };
};

export const updateEvent = async (
  eventId: number,
  organizerId: number,
  payload: UpdateEventInput,
) => {
  const { total_seats, ...input } = payload;

  const existingRes = await pool.query(
    'SELECT id, organizer_id FROM events WHERE id = $1',
    [eventId],
  );

  const existing = existingRes.rows[0];
  if (!existing) {
    throw new AppError(404, 'Event not found');
  }
  if (existing.organizer_id !== organizerId) {
    throw new AppError(403, 'Forbidden: you can only update your own events');
  }

  const setClauses: string[] = [];
  const values: unknown[] = [];

  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) {
      values.push(key === 'date' ? new Date(value as string).toISOString() : value);
      setClauses.push(`${key} = $${values.length}`);
    }
  }

  if (total_seats !== undefined) {
    const soldRes = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId],
    );
    const availableSeats = total_seats - soldRes.rows[0].sold;
    if (availableSeats < 0) {
      throw new AppError(400, 'total_seats cannot be lower than tickets already sold');
    }
    values.push(availableSeats);
    setClauses.push(`available_seats = $${values.length}`);
  }

  setClauses.push('updated_at = NOW()');
  values.push(eventId);

  const updated = await pool.query(
    `UPDATE events
     SET ${setClauses.join(', ')}
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  return updated.rows[0];
};

export const deleteEvent = async (
  eventId: number,
  organizerId: number,
): Promise<void> => {
  const existingRes = await pool.query(
    'SELECT id, organizer_id FROM events WHERE id = $1',
    [eventId],
  );

  const existing = existingRes.rows[0];
  if (!existing) {
    throw new AppError(404, 'Event not found');
  }
  if (existing.organizer_id !== organizerId) {
    throw new AppError(403, 'Forbidden: you can only delete your own events');
  }

  const confirmedRes = await pool.query(
    `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [eventId],
  );
  if (confirmedRes.rows.length > 0) {
    throw new AppError(400, 'Cannot delete event with confirmed bookings');
  }

  await pool.query('DELETE FROM events WHERE id = $1', [eventId]);
};


export const eventService = {
  createEvent, getAllEvents, getEventById, updateEvent, deleteEvent,
}
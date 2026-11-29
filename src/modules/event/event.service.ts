import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import { CreateEventInput } from "./event.schema";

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


export const eventService = {
  createEvent, getAllEvents, getEventById,
}
import { Request, Response } from "express";
import { eventService } from "./event.service";
import { CreateEventInput, UpdateEventInput } from "./event.schema";

const createEvent = async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.createEvent(req.user!.id, req.body as CreateEventInput);
  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data: event,
  });
};

const getAllEvents = async (req: Request, res: Response): Promise<void> => {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const events = await eventService.getAllEvents(search);
  res.status(200).json({
    success: true,
    message: 'Events retrieved successfully',
    data: events,
  });
};

const getEventById = async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.getEventById(Number(req.params.id));
  res.status(200).json({
    success: true,
    message: 'Event retrieved successfully',
    data: event,
  });
};

export const updateEvent = async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.updateEvent(
    Number(req.params.id),
    req.user!.id,
    req.body as UpdateEventInput,
  );
  res.status(200).json({
    success: true,
    message: 'Event updated successfully',
    data: event,
  });
};

export const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  await eventService.deleteEvent(Number(req.params.id), req.user!.id);
  res.status(200).json({
    success: true,
    message: 'Event deleted successfully',
    data: null,
  });
};

export const eventController = {
  createEvent, getAllEvents, getEventById, updateEvent, deleteEvent,
}
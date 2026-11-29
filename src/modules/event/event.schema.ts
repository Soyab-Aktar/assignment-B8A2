import z from "zod";

const dateStringSchema = z
  .string()
  .trim()
  .min(1, 'Date is required')
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  });

export const createEventSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1, 'Description is required'),
  category: z.string().trim().min(1, 'Category is required'),
  date: dateStringSchema,
  location: z.string().trim().min(1, 'Location is required'),
  total_seats: z
    .number()
    .int('total_seats must be an integer')
    .positive('total_seats must be greater than 0'),
  price: z.number().finite().min(0, 'price must be 0 or greater'),
});

export const listEventsQuerySchema = z.object({
  search: z.string().optional(),
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').optional(),
    description: z.string().trim().min(1, 'Description cannot be empty').optional(),
    category: z.string().trim().min(1, 'Category cannot be empty').optional(),
    date: dateStringSchema.optional(),
    location: z.string().trim().min(1, 'Location cannot be empty').optional(),
    total_seats: z
      .number()
      .int('total_seats must be an integer')
      .positive('total_seats must be greater than 0')
      .optional(),
    price: z.number().finite().min(0, 'price must be 0 or greater').optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one updatable field is required',
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;



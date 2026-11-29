import z from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Invalid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .refine((val) => val.trim().length > 0, 'Password cannot be blank'),
  role: z
    .enum(['attendee', 'organizer'], {
      message: "Role must be either 'attendee' or 'organizer'",
    })
    .default('attendee'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
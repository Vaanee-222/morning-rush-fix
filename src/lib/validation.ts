import { z } from 'zod';

export const emailSchema = z.string().trim().email('Invalid email').max(255);
export const nameSchema = z.string().trim().min(1, 'Required').max(100);
export const phoneSchema = z.string().trim().min(7, 'Invalid phone').max(20);
export const passwordSchema = z.string().min(8, 'Min 8 characters').max(128);
export const longTextSchema = z.string().trim().max(2000);

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Required'),
});

export const contactSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1, 'Required').max(2000),
});

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  category: z.string().max(50).optional(),
  message: z.string().trim().min(1, 'Please share a message').max(2000),
});

export const betaApplicationSchema = z.object({
  full_name: nameSchema,
  email: emailSchema,
  phone: phoneSchema.optional().or(z.literal('')),
  city: z.string().max(100).optional(),
  motivation: z.string().trim().min(20, 'Tell us a bit more').max(2000),
});

export const careersSchema = z.object({
  full_name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  role: z.string().max(100),
  cover_letter: longTextSchema.optional(),
});

export function flatten(err: z.ZodError) {
  return err.errors.map(e => e.message).join(', ');
}

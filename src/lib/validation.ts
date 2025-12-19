import { z } from "zod";
import {
  MIN_PASSWORD_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_FILE_SIZE_BYTES,
  ALLOWED_IMAGE_TYPES,
  MAX_CONVERSATION_TITLE_LENGTH
} from "./constants";

// Email validation
export const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Please enter a valid email address");

// Password validation
export const passwordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

// Simpler password for sign-in (less strict)
export const signInPasswordSchema = z
  .string()
  .min(1, "Password is required");

// Auth form schemas
export const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const signInSchema = z.object({
  email: emailSchema,
  password: signInPasswordSchema,
});

// Chat message validation
export const messageSchema = z
  .string()
  .min(1, "Message cannot be empty")
  .max(MAX_MESSAGE_LENGTH, `Message must be less than ${MAX_MESSAGE_LENGTH} characters`);

// Conversation title validation
export const conversationTitleSchema = z
  .string()
  .min(1, "Title is required")
  .max(MAX_CONVERSATION_TITLE_LENGTH, `Title must be less than ${MAX_CONVERSATION_TITLE_LENGTH} characters`);

// File validation
export const imageFileSchema = z.object({
  size: z.number().max(MAX_FILE_SIZE_BYTES, "File is too large"),
  type: z.enum(ALLOWED_IMAGE_TYPES as [string, ...string[]], {
    errorMap: () => ({ message: "Invalid file type. Please upload an image." }),
  }),
});

// Validate file before upload
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  try {
    imageFileSchema.parse({ size: file.size, type: file.type });
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, error: error.errors[0]?.message };
    }
    return { valid: false, error: "Invalid file" };
  }
}

// Sanitize user input to prevent XSS
export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

// Validate email format
export function isValidEmail(email: string): boolean {
  try {
    emailSchema.parse(email);
    return true;
  } catch {
    return false;
  }
}

// Validate password strength
export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  try {
    passwordSchema.parse(password);
    return { valid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, errors: error.errors.map(e => e.message) };
    }
    return { valid: false, errors: ["Invalid password"] };
  }
}

// Type exports
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type SignInFormData = z.infer<typeof signInSchema>;

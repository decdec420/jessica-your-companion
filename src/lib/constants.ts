// Application Constants

// File upload limits
export const MAX_FILE_SIZE_MB = 5;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

// Authentication
export const MIN_PASSWORD_LENGTH = 8;
export const SESSION_CHECK_INTERVAL_MS = 60000; // 1 minute

// Chat
export const MAX_MESSAGE_LENGTH = 10000;
export const MAX_CONVERSATION_TITLE_LENGTH = 100;
export const MESSAGES_PER_PAGE = 50;

// API
export const API_TIMEOUT_MS = 30000;
export const MAX_RETRIES = 3;

// UI
export const TOAST_DURATION_MS = 5000;
export const DEBOUNCE_DELAY_MS = 300;
export const SCROLL_BEHAVIOR = "smooth" as const;

// Animation durations
export const ANIMATION_DURATION_FAST = 150;
export const ANIMATION_DURATION_NORMAL = 300;
export const ANIMATION_DURATION_SLOW = 500;

// Accessibility
export const FOCUS_VISIBLE_OUTLINE = "ring-2 ring-primary ring-offset-2";

// Error messages
export const ERROR_MESSAGES = {
  GENERIC: "An unexpected error occurred. Please try again.",
  NETWORK: "Network error. Please check your connection and try again.",
  AUTH_REQUIRED: "You must be signed in to perform this action.",
  INVALID_EMAIL: "Please enter a valid email address.",
  INVALID_PASSWORD: "Password must be at least 8 characters long.",
  FILE_TOO_LARGE: `File size must be less than ${MAX_FILE_SIZE_MB}MB.`,
  INVALID_FILE_TYPE: "Please select a valid image file (JPEG, PNG, GIF, or WebP).",
  SESSION_EXPIRED: "Your session has expired. Please sign in again.",
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  MESSAGE_SENT: "Message sent successfully.",
  FILE_UPLOADED: "File uploaded successfully.",
  SETTINGS_SAVED: "Settings saved successfully.",
  SIGNED_OUT: "You have been signed out.",
} as const;

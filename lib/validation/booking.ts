import { z } from 'zod';

// Booking request validation schema
export const BookingRequestSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  intent: z.string().optional(),
  preferredStart: z.string().datetime('Invalid datetime format'),
  durationMinutes: z.number().min(15).max(120).default(30),
  source: z.enum(['voiceflow', 'manual', 'website']).default('manual'),
  companyName: z.string().optional(),
  message: z.string().optional(),
});

// Booking response schema
export const BookingResponseSchema = z.object({
  confirmed: z.boolean(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  eventId: z.string().optional(),
  calendarUrl: z.string().url().optional(),
  contactId: z.string().optional(),
  appointmentId: z.string().optional(),
  message: z.string().optional(),
  error: z.string().optional(),
});

// Available slots request/response schemas
export const AvailableSlotsRequestSchema = z.object({
  date: z.string().datetime('Invalid date format'),
  durationMinutes: z.number().min(15).max(120).default(30),
  timezone: z.string().default('America/New_York'),
});

export const AvailableSlotsResponseSchema = z.object({
  date: z.string().datetime(),
  slots: z.array(z.object({
    start: z.string().datetime(),
    end: z.string().datetime(),
    available: z.boolean(),
  })),
});

// Cancel booking schema
export const CancelBookingSchema = z.object({
  appointmentId: z.string(),
  reason: z.string().optional(),
});

// Reschedule booking schema
export const RescheduleBookingSchema = z.object({
  appointmentId: z.string(),
  newStart: z.string().datetime(),
  durationMinutes: z.number().min(15).max(120).default(30),
});

// Webhook validation (for Voiceflow)
export const VoiceflowWebhookSchema = z.object({
  sessionId: z.string(),
  userId: z.string(),
  timestamp: z.string().datetime(),
  transcript: z.string(),
  intent: z.string().optional(),
  entities: z.record(z.any()).optional(),
  metadata: z.record(z.any()).optional(),
});

// Type exports for TypeScript usage
export type BookingRequest = z.infer<typeof BookingRequestSchema>;
export type BookingResponse = z.infer<typeof BookingResponseSchema>;
export type AvailableSlotsRequest = z.infer<typeof AvailableSlotsRequestSchema>;
export type AvailableSlotsResponse = z.infer<typeof AvailableSlotsResponseSchema>;
export type CancelBooking = z.infer<typeof CancelBookingSchema>;
export type RescheduleBooking = z.infer<typeof RescheduleBookingSchema>;
export type VoiceflowWebhook = z.infer<typeof VoiceflowWebhookSchema>;

// Business hours validation
export function isWithinBusinessHours(date: Date): boolean {
  const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
  const hour = date.getHours();
  
  // Monday to Friday (1-5), 9 AM to 5 PM
  return dayOfWeek >= 1 && dayOfWeek <= 5 && hour >= 9 && hour < 17;
}

// Buffer validation (ensure 15 minutes before/after)
export function hasRequiredBuffer(
  requestedStart: Date, 
  requestedEnd: Date, 
  existingEvents: Array<{ start: Date; end: Date }>
): boolean {
  const BUFFER_MINUTES = 15;
  const bufferMs = BUFFER_MINUTES * 60 * 1000;
  
  return existingEvents.every(event => {
    // Check if there's sufficient buffer before the event
    const beforeBuffer = event.start.getTime() - requestedEnd.getTime();
    const afterBuffer = requestedStart.getTime() - event.end.getTime();
    
    // Either we're completely before (with buffer) or completely after (with buffer)
    return beforeBuffer >= bufferMs || afterBuffer >= bufferMs;
  });
}

// Timezone conversion helper
export function convertToTimezone(date: Date, timezone: string): Date {
  return new Date(date.toLocaleString('en-US', { timeZone: timezone }));
}

// Validate booking time constraints
export const BookingConstraintsSchema = z.object({
  minAdvanceHours: z.number().min(0).default(2), // At least 2 hours in advance
  maxAdvanceDays: z.number().min(1).default(60),  // Up to 60 days in advance
  allowWeekends: z.boolean().default(false),
  businessHoursStart: z.number().min(0).max(23).default(9),   // 9 AM
  businessHoursEnd: z.number().min(0).max(23).default(17),    // 5 PM
  bufferMinutes: z.number().min(0).default(15),
  defaultDuration: z.number().min(15).max(240).default(30),
});

export type BookingConstraints = z.infer<typeof BookingConstraintsSchema>;
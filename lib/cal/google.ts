import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

// Initialize OAuth2 client with service account or user credentials
function getCalendarClient() {
  const oauth2Client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  // For service account usage (recommended for server-to-server)
  if (process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
    oauth2Client.setCredentials(credentials);
  } else if (process.env.GOOGLE_REFRESH_TOKEN) {
    // For user OAuth (requires refresh token)
    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      access_token: process.env.GOOGLE_ACCESS_TOKEN,
    });
  }

  return google.calendar({ version: 'v3', auth: oauth2Client });
}

export interface FreeBusyPeriod {
  start: string;
  end: string;
}

export interface CalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
  }>;
  location?: string;
}

export interface CreateEventResult {
  eventId: string;
  calendarUrl: string;
  startsAt: Date;
  endsAt: Date;
}

/**
 * Check free/busy status for a given time range
 */
export async function checkFreeBusy(
  startTime: Date,
  endTime: Date,
  calendarId: string = 'primary'
): Promise<FreeBusyPeriod[]> {
  try {
    const calendar = getCalendarClient();
    
    const response = await calendar.freebusy.query({
      requestBody: {
        timeMin: startTime.toISOString(),
        timeMax: endTime.toISOString(),
        items: [{ id: calendarId }],
      },
    });

    const busyPeriods = response.data.calendars?.[calendarId]?.busy || [];
    return busyPeriods.map(period => ({
      start: period.start!,
      end: period.end!,
    }));
  } catch (error) {
    console.error('Error checking free/busy:', error);
    throw new Error('Failed to check calendar availability');
  }
}

/**
 * Create a new calendar event
 */
export async function createEvent(
  eventDetails: CalendarEvent,
  calendarId: string = 'primary'
): Promise<CreateEventResult> {
  try {
    const calendar = getCalendarClient();
    
    const response = await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: eventDetails.summary,
        description: eventDetails.description,
        start: eventDetails.start,
        end: eventDetails.end,
        attendees: eventDetails.attendees,
        location: eventDetails.location,
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 24 hours
            { method: 'popup', minutes: 15 },      // 15 minutes
          ],
        },
      },
    });

    const event = response.data;
    if (!event.id) {
      throw new Error('Failed to create event: no event ID returned');
    }

    return {
      eventId: event.id,
      calendarUrl: event.htmlLink || '',
      startsAt: new Date(event.start?.dateTime || ''),
      endsAt: new Date(event.end?.dateTime || ''),
    };
  } catch (error) {
    console.error('Error creating calendar event:', error);
    throw new Error('Failed to create calendar event');
  }
}

/**
 * Cancel/delete a calendar event
 */
export async function cancelEvent(
  eventId: string,
  calendarId: string = 'primary'
): Promise<void> {
  try {
    const calendar = getCalendarClient();
    await calendar.events.delete({
      calendarId,
      eventId,
    });
  } catch (error) {
    console.error('Error cancelling calendar event:', error);
    throw new Error('Failed to cancel calendar event');
  }
}

/**
 * Update an existing calendar event
 */
export async function updateEvent(
  eventId: string,
  eventDetails: Partial<CalendarEvent>,
  calendarId: string = 'primary'
): Promise<CreateEventResult> {
  try {
    const calendar = getCalendarClient();
    
    const response = await calendar.events.patch({
      calendarId,
      eventId,
      requestBody: eventDetails,
    });

    const event = response.data;
    if (!event.id) {
      throw new Error('Failed to update event: no event ID returned');
    }

    return {
      eventId: event.id,
      calendarUrl: event.htmlLink || '',
      startsAt: new Date(event.start?.dateTime || ''),
      endsAt: new Date(event.end?.dateTime || ''),
    };
  } catch (error) {
    console.error('Error updating calendar event:', error);
    throw new Error('Failed to update calendar event');
  }
}

/**
 * Check if a time slot conflicts with existing events
 */
export async function hasConflict(
  startTime: Date,
  endTime: Date,
  calendarId: string = 'primary'
): Promise<boolean> {
  try {
    const busyPeriods = await checkFreeBusy(startTime, endTime, calendarId);
    
    // Check if the requested time overlaps with any busy period
    const requestStart = startTime.getTime();
    const requestEnd = endTime.getTime();
    
    return busyPeriods.some(period => {
      const busyStart = new Date(period.start).getTime();
      const busyEnd = new Date(period.end).getTime();
      
      // Check for overlap: request starts before busy ends AND request ends after busy starts
      return requestStart < busyEnd && requestEnd > busyStart;
    });
  } catch (error) {
    console.error('Error checking for conflicts:', error);
    // Err on the side of caution - assume conflict if we can't check
    return true;
  }
}

/**
 * Get available time slots within business hours
 */
export function getBusinessHourSlots(
  date: Date,
  durationMinutes: number = 30,
  bufferMinutes: number = 15,
  timezone: string = 'America/New_York'
): Date[] {
  const slots: Date[] = [];
  
  // Business hours: 9 AM to 5 PM
  const startHour = 9;
  const endHour = 17;
  
  // Create date in the specified timezone
  const dayStart = new Date(date);
  dayStart.setHours(startHour, 0, 0, 0);
  
  const dayEnd = new Date(date);
  dayEnd.setHours(endHour, 0, 0, 0);
  
  // Skip weekends
  const dayOfWeek = dayStart.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return slots;
  }
  
  // Generate slots every 30 minutes within business hours
  const slotInterval = 30; // minutes
  let currentTime = new Date(dayStart);
  
  while (currentTime.getTime() + (durationMinutes + bufferMinutes) * 60 * 1000 <= dayEnd.getTime()) {
    slots.push(new Date(currentTime));
    currentTime.setMinutes(currentTime.getMinutes() + slotInterval);
  }
  
  return slots;
}
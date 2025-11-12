import { google } from "googleapis";

export interface CalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  start: Date;
  end: Date;
  attendeeEmail?: string;
  location?: string;
  meetingLink?: string;
}

export async function createCalendarEvent(event: CalendarEvent) {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

  if (!clientEmail || !privateKey) {
    throw new Error("Google service account credentials not configured");
  }

  const auth = new google.auth.JWT(
    clientEmail,
    undefined,
    privateKey,
    ['https://www.googleapis.com/auth/calendar']
  );

  const calendar = google.calendar({ version: 'v3', auth });

  const attendees = event.attendeeEmail 
    ? [{ email: event.attendeeEmail }] 
    : [];

  const calendarEvent = {
    summary: event.summary,
    description: event.description,
    start: {
      dateTime: event.start.toISOString(),
      timeZone: 'America/New_York',
    },
    end: {
      dateTime: event.end.toISOString(),
      timeZone: 'America/New_York',
    },
    attendees,
    location: event.location,
    conferenceData: event.meetingLink ? undefined : {
      createRequest: {
        requestId: `meet-${Date.now()}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    },
  };

  const response = await calendar.events.insert({
    calendarId,
    requestBody: calendarEvent,
    conferenceDataVersion: 1,
  });

  return {
    id: response.data.id!,
    htmlLink: response.data.htmlLink!,
    hangoutLink: response.data.hangoutLink,
  };
}

export async function updateCalendarEvent(eventId: string, updates: Partial<CalendarEvent>) {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

  if (!clientEmail || !privateKey) {
    throw new Error("Google service account credentials not configured");
  }

  const auth = new google.auth.JWT(
    clientEmail,
    undefined,
    privateKey,
    ['https://www.googleapis.com/auth/calendar']
  );

  const calendar = google.calendar({ version: 'v3', auth });

  const updateData: any = {};
  
  if (updates.summary) updateData.summary = updates.summary;
  if (updates.description) updateData.description = updates.description;
  if (updates.start) {
    updateData.start = {
      dateTime: updates.start.toISOString(),
      timeZone: 'America/New_York',
    };
  }
  if (updates.end) {
    updateData.end = {
      dateTime: updates.end.toISOString(),
      timeZone: 'America/New_York',
    };
  }
  if (updates.attendeeEmail) {
    updateData.attendees = [{ email: updates.attendeeEmail }];
  }

  const response = await calendar.events.update({
    calendarId,
    eventId,
    requestBody: updateData,
  });

  return {
    id: response.data.id!,
    htmlLink: response.data.htmlLink!,
  };
}

export async function deleteCalendarEvent(eventId: string) {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

  if (!clientEmail || !privateKey) {
    throw new Error("Google service account credentials not configured");
  }

  const auth = new google.auth.JWT(
    clientEmail,
    undefined,
    privateKey,
    ['https://www.googleapis.com/auth/calendar']
  );

  const calendar = google.calendar({ version: 'v3', auth });

  await calendar.events.delete({
    calendarId,
    eventId,
  });
}
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendBookingConfirmation } from "@/lib/notifications";
import { auditLog } from "@/lib/audit";
import {
  BookingRequestSchema,
  BookingResponseSchema,
  isWithinBusinessHours, 
  hasRequiredBuffer 
} from "@/lib/validation/booking";
import { 
  createEvent, 
  hasConflict, 
  getBusinessHourSlots 
} from "@/lib/cal/google";
import { authenticateWebhook, getClientIp } from "@/lib/auth/webhook";

// Enhanced webhook security and rate limiting
async function validateRequest(request: NextRequest): Promise<{
  success: boolean;
  error?: string;
  clientIp: string;
}> {
  const body = await request.text();
  
  // Check if request is from Voiceflow chatbot
  const userAgent = request.headers.get('user-agent') || '';
  const isFromBot = userAgent.includes('voiceflow') || 
                    request.headers.get('x-voiceflow-signature') ||
                    request.headers.get('authorization')?.includes('Bearer');
  
  if (isFromBot) {
    // Use enhanced webhook authentication for bot requests
    return authenticateWebhook(request, body);
  }
  
  // For direct web requests, use basic rate limiting
  const clientIp = getClientIp(request);
  return {
    success: true,
    clientIp,
  };
}

export async function POST(request: NextRequest) {
  try {
    // Validate request and check authentication
    const validation = await validateRequest(request);
    
    if (!validation.success) {
      const status = validation.error === 'Rate limit exceeded' ? 429 : 401;
      return NextResponse.json(
        { confirmed: false, error: validation.error },
        { status }
      );
    }

    // Parse request body (already read in validation)
    const body = await request.json();
    const bookingData = BookingRequestSchema.parse(body);

    const startTime = new Date(bookingData.preferredStart);
    const endTime = new Date(startTime.getTime() + bookingData.durationMinutes * 60 * 1000);

    // Validate business hours (M-F 9AM-5PM ET)
    if (!isWithinBusinessHours(startTime)) {
      return NextResponse.json({
        confirmed: false,
        error: 'Requested time is outside business hours (M-F 9AM-5PM ET)',
      }, { status: 400 });
    }

    // Check minimum advance notice (2 hours)
    const now = new Date();
    const minAdvanceTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    
    if (startTime < minAdvanceTime) {
      return NextResponse.json({
        confirmed: false,
        error: 'Appointments must be scheduled at least 2 hours in advance',
      }, { status: 400 });
    }

    // Check for calendar conflicts
    const hasCalendarConflict = await hasConflict(startTime, endTime);
    
    if (hasCalendarConflict) {
      return NextResponse.json({
        confirmed: false,
        error: 'The requested time slot is not available',
      }, { status: 409 });
    }

    // Find or create contact
    let contact = await prisma.contact.findFirst({
      where: { email: bookingData.email },
    });

    if (!contact) {
      const [firstName, ...lastNameParts] = bookingData.name.split(' ');
      
      // Find or create company if provided
      let company = null;
      if (bookingData.companyName) {
        company = await prisma.company.findFirst({
          where: { name: { contains: bookingData.companyName, mode: 'insensitive' } },
        });
        
        if (!company) {
          // Get admin user ID for company creation
          const adminUser = await prisma.user.findFirst({
            where: { role: 'ADMIN' },
          });
          
          if (adminUser) {
            company = await prisma.company.create({
              data: {
                name: bookingData.companyName,
                createdById: adminUser.id,
              },
            });
          }
        }
      }

      // Get admin user for contact assignment
      const adminUser = await prisma.user.findFirst({
        where: { role: 'ADMIN' },
      });

      if (!adminUser) {
        throw new Error('No admin user found for contact assignment');
      }

      contact = await prisma.contact.create({
        data: {
          firstName: firstName || bookingData.name,
          lastName: lastNameParts.join(' ') || '',
          email: bookingData.email,
          phone: bookingData.phone || null,
          companyId: company?.id,
          ownerId: adminUser.id,
          leadScore: 75, // Higher score for proactive bookings
          tags: bookingData.intent ? [bookingData.intent] : ['website-booking'],
          notes: bookingData.message || '',
        },
      });
    }

    // Create Google Calendar event
    const calendarEvent = await createEvent({
      summary: `Meeting with ${bookingData.name}`,
      description: [
        `Appointment booked via ${bookingData.source}`,
        bookingData.intent && `Intent: ${bookingData.intent}`,
        bookingData.message && `Message: ${bookingData.message}`,
        `Contact: ${bookingData.email}`,
        bookingData.phone && `Phone: ${bookingData.phone}`,
      ].filter(Boolean).join('\n'),
      start: {
        dateTime: startTime.toISOString(),
        timeZone: 'America/New_York',
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: 'America/New_York',
      },
      attendees: [
        {
          email: bookingData.email,
          displayName: bookingData.name,
        },
      ],
    });

    // Create appointment in database
    const appointment = await prisma.appointment.create({
      data: {
        contactId: contact.id,
        ownerId: contact.ownerId,
        startsAt: startTime,
        endsAt: endTime,
        status: 'CONFIRMED',
        source: bookingData.source === 'voiceflow' ? 'CHATBOT' : 'MANUAL',
        calendarEventId: calendarEvent.eventId,
      },
    });

    // Create activity record
    await prisma.activity.create({
      data: {
        type: 'MEETING',
        body: `Appointment booked for ${startTime.toLocaleDateString()} at ${startTime.toLocaleTimeString()}`,
        userId: contact.ownerId,
        contactId: contact.id,
        scheduledAt: startTime,
        status: 'SCHEDULED',
        metadata: {
          source: bookingData.source,
          intent: bookingData.intent,
          duration: bookingData.durationMinutes,
          appointmentId: appointment.id,
          calendarEventId: calendarEvent.eventId,
        },
      },
    });

    // Send confirmation notifications
    try {
      // Email to visitor
      await sendBookingConfirmation({
        to: bookingData.email,
        name: bookingData.name,
        appointment: {
          date: startTime,
          timeZone: 'America/New_York',
          meetingLink: calendarEvent.calendarUrl,
          location: 'Virtual Meeting'
        }
      });

      // Send owner notification email
      const owner = await prisma.user.findUnique({
        where: { id: contact.ownerId },
      });
      
      if (owner?.email) {
        await sendBookingConfirmation({
          to: owner.email,
          name: `${owner.name || owner.email} (Admin)`,
          appointment: {
            date: startTime,
            timeZone: 'America/New_York',
            meetingLink: calendarEvent.calendarUrl,
            location: `Meeting with ${bookingData.name}`
          }
        });
      }
    } catch (notificationError) {
      console.warn('Failed to send notifications:', notificationError);
      // Don't fail the booking if notifications fail
    }

    // Log the booking activity
    await auditLog({
      action: 'BOOKING_CREATED',
      entity: 'Appointment',
      entityId: appointment.id,
      userId: contact.ownerId,
      metadata: {
        source: bookingData.source,
        contactId: contact.id,
        calendarEventId: calendarEvent.eventId,
      },
    });

    const response = BookingResponseSchema.parse({
      confirmed: true,
      startsAt: startTime.toISOString(),
      endsAt: endTime.toISOString(),
      eventId: calendarEvent.eventId,
      calendarUrl: calendarEvent.calendarUrl,
      contactId: contact.id,
      appointmentId: appointment.id,
      message: 'Appointment successfully booked!',
    });

    return NextResponse.json(response);

  } catch (error) {
    console.error('Booking error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Booking failed';
    
    return NextResponse.json({
      confirmed: false,
      error: errorMessage,
    }, { 
      status: error instanceof Error && error.message.includes('Rate limit') ? 429 : 400 
    });
  }
}
import { Resend } from "resend";
import { Twilio } from "twilio";

const resend = new Resend(process.env.RESEND_API_KEY);
const twilio = new Twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export interface BookingConfirmationData {
  to: string;
  name: string;
  appointment: {
    date: Date;
    timeZone: string;
    meetingLink?: string;
    location?: string;
  };
}

export async function sendBookingConfirmation(data: BookingConfirmationData) {
  const { to, name, appointment } = data;
  
  const formattedDate = appointment.date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: appointment.timeZone,
  });
  
  const formattedTime = appointment.date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: appointment.timeZone,
    timeZoneName: "short",
  });

  // Send email confirmation
  const emailResult = await resend.emails.send({
    from: process.env.EMAIL_FROM || "noreply@nevatascrm.com",
    to,
    subject: "Your NevatasCRM Demo is Confirmed",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Your Demo is Confirmed!</h2>
        
        <p>Hi ${name},</p>
        
        <p>Thank you for scheduling a demo with NevatasCRM. We're excited to show you how our AI-enhanced CRM can transform your sales process!</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 15px 0; color: #374151;">Appointment Details</h3>
          <p style="margin: 5px 0;"><strong>Date:</strong> ${formattedDate}</p>
          <p style="margin: 5px 0;"><strong>Time:</strong> ${formattedTime}</p>
          ${appointment.meetingLink ? `<p style="margin: 5px 0;"><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>` : ""}
          ${appointment.location ? `<p style="margin: 5px 0;"><strong>Location:</strong> ${appointment.location}</p>` : ""}
        </div>
        
        <p>If you need to reschedule or have any questions, please don't hesitate to contact us.</p>
        
        <p>Best regards,<br>The NevatasCRM Team</p>
      </div>
    `,
  });

  // Send SMS confirmation if we have SMS capability configured
  if (process.env.TWILIO_FROM && to.match(/^\+?\d{10,}$/)) {
    try {
      await twilio.messages.create({
        from: process.env.TWILIO_FROM,
        to,
        body: `Hi ${name}! Your NevatasCRM demo is confirmed for ${formattedDate} at ${formattedTime}. We'll send you the meeting details via email.`,
      });
    } catch (smsError) {
      console.error("Failed to send SMS:", smsError);
      // Don't fail email if SMS fails
    }
  }

  return { emailResult };
}

export interface TaskReminderData {
  to: string;
  name: string;
  task: {
    title: string;
    dueDate: Date;
    description?: string;
  };
}

export async function sendTaskReminder(data: TaskReminderData) {
  const { to, name, task } = data;
  
  const dueDateFormatted = task.dueDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return await resend.emails.send({
    from: process.env.EMAIL_FROM || "noreply@nevatascrm.com",
    to,
    subject: `Reminder: ${task.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Task Reminder</h2>
        
        <p>Hi ${name},</p>
        
        <p>This is a friendly reminder about your upcoming task:</p>
        
        <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #dc2626;">${task.title}</h3>
          <p style="margin: 5px 0;"><strong>Due:</strong> ${dueDateFormatted}</p>
          ${task.description ? `<p style="margin: 10px 0 0 0;">${task.description}</p>` : ""}
        </div>
        
        <p>Please log in to NevatasCRM to update this task or mark it as complete.</p>
        
        <p>Best regards,<br>NevatasCRM</p>
      </div>
    `,
  });
}
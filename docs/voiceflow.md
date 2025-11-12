# Voiceflow Integration Guide

## Overview

NevatasCRM integrates with Voiceflow to provide an intelligent chatbot that can automatically book appointments directly into your calendar and CRM system.

## Setup Instructions

### 1. Voiceflow Project Configuration

1. Log into your Voiceflow account and create a new project
2. Copy your Project ID from the project settings
3. Add the Project ID to your `.env` file:
   ```
   NEXT_PUBLIC_VOICEFLOW_PROJECT_ID=your-project-id-here
   ```

### 2. Webhook Configuration

1. In your Voiceflow project, navigate to the Integrations section
2. Add a webhook with the following settings:
   - **URL**: `https://your-domain.com/api/webhooks/voiceflow`
   - **Method**: POST
   - **Events**: Conversation End, Intent Captured
   - **Secret**: Generate a secure secret and add to `.env`:
     ```
     VOICEFLOW_WEBHOOK_SECRET=your-webhook-secret-here
     ```

### 3. Flow Configuration

Use this example flow structure to enable booking functionality:

```json
{
  "version": "1.0",
  "flows": [
    {
      "id": "booking-flow",
      "name": "Appointment Booking",
      "steps": [
        {
          "type": "speak",
          "payload": {
            "message": "Hi! I'm here to help you book a meeting with our team. What's your name?"
          }
        },
        {
          "type": "capture",
          "payload": {
            "variable": "name",
            "intent": "capture_name"
          }
        },
        {
          "type": "speak",
          "payload": {
            "message": "Great! What's your email address?"
          }
        },
        {
          "type": "capture",
          "payload": {
            "variable": "email",
            "intent": "capture_email"
          }
        },
        {
          "type": "speak",
          "payload": {
            "message": "What would you like to discuss in the meeting?"
          }
        },
        {
          "type": "capture",
          "payload": {
            "variable": "intent",
            "intent": "capture_intent"
          }
        },
        {
          "type": "speak",
          "payload": {
            "message": "When would you prefer to meet? Please provide your preferred date and time."
          }
        },
        {
          "type": "capture",
          "payload": {
            "variable": "preferred_time",
            "intent": "capture_datetime"
          }
        },
        {
          "type": "api",
          "payload": {
            "method": "POST",
            "url": "https://your-domain.com/api/booking",
            "headers": {
              "Authorization": "Bearer your-voiceflow-api-key",
              "Content-Type": "application/json"
            },
            "body": {
              "name": "{name}",
              "email": "{email}",
              "intent": "{intent}",
              "preferredStart": "{preferred_time}",
              "durationMinutes": 30,
              "source": "voiceflow"
            }
          }
        },
        {
          "type": "condition",
          "payload": {
            "conditions": [
              {
                "type": "api_success",
                "value": "confirmed",
                "operator": "equals",
                "compare": true
              }
            ],
            "success": [
              {
                "type": "speak",
                "payload": {
                  "message": "Perfect! Your meeting has been booked for {api.startsAt}. You'll receive a confirmation email shortly with calendar details."
                }
              }
            ],
            "failure": [
              {
                "type": "speak",
                "payload": {
                  "message": "I'm sorry, that time slot isn't available. Let me connect you with someone who can help find an alternative time."
                }
              }
            ]
          }
        }
      ]
    }
  ]
}
```

## API Integration

### Booking Endpoint

The chatbot calls `/api/booking` with this payload:

```typescript
{
  "name": "Jordan Avery",
  "email": "jordan@acme.com",
  "phone": "+15615550123", // optional
  "intent": "demo",
  "preferredStart": "2025-11-12T14:00:00-05:00",
  "durationMinutes": 30,
  "source": "voiceflow",
  "companyName": "Acme Corp" // optional
}
```

### Response Format

Success response:
```typescript
{
  "confirmed": true,
  "startsAt": "2025-11-12T14:00:00-05:00",
  "endsAt": "2025-11-12T14:30:00-05:00",
  "eventId": "google-calendar-event-id",
  "calendarUrl": "https://calendar.google.com/calendar/event?eid=...",
  "contactId": "contact-uuid",
  "appointmentId": "appointment-uuid",
  "message": "Appointment successfully booked!"
}
```

Error response:
```typescript
{
  "confirmed": false,
  "error": "The requested time slot is not available"
}
```

## Environment Variables

Add these to your `.env` file:

```bash
# Voiceflow Configuration
NEXT_PUBLIC_VOICEFLOW_PROJECT_ID=your-project-id
VOICEFLOW_API_KEY=your-api-key
VOICEFLOW_WEBHOOK_SECRET=your-webhook-secret

# Required for booking functionality
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token
GOOGLE_CALENDAR_CALENDAR_ID=primary

# Notifications
RESEND_API_KEY=your-resend-key
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=your-twilio-number
```

## Testing

### 1. Test the Widget

1. Visit your website homepage
2. Look for the chat widget in the bottom right corner
3. Start a conversation and try the booking flow

### 2. Test the API Directly

```bash
curl -X POST https://your-domain.com/api/booking \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-voiceflow-api-key" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "preferredStart": "2025-11-12T15:00:00-05:00",
    "durationMinutes": 30,
    "source": "voiceflow"
  }'
```

## Troubleshooting

### Common Issues

1. **Widget not appearing**: Check `NEXT_PUBLIC_VOICEFLOW_PROJECT_ID` is set correctly
2. **Booking fails**: Verify Google Calendar API credentials and business hours
3. **Webhook not receiving data**: Check webhook URL and secret configuration
4. **Rate limiting**: Booking API has a 10 requests/minute limit per IP

### Debug Mode

Set `NODE_ENV=development` to see detailed error logs in the console.

### Webhook Testing

Use a tool like ngrok to expose your local development server for webhook testing:

```bash
ngrok http 3000
# Use the HTTPS URL for webhook configuration
```

## Security Considerations

1. Always validate webhook signatures using `VOICEFLOW_WEBHOOK_SECRET`
2. Use HTTPS URLs for all webhook endpoints
3. Implement rate limiting on public APIs
4. Validate and sanitize all user inputs
5. Store API keys securely and never expose them in client-side code

## Advanced Configuration

### Custom Intent Handling

You can extend the webhook endpoint to handle custom intents:

```typescript
// In /app/api/webhooks/voiceflow/route.ts
switch (webhookData.intent) {
  case 'book_demo':
    // Handle demo booking
    break;
  case 'request_support':
    // Create support ticket
    break;
  case 'get_pricing':
    // Send pricing information
    break;
}
```

### Multi-language Support

Configure Voiceflow for multiple languages and adjust the booking flow accordingly.

### Analytics Integration

Track booking conversions and chatbot performance:

```typescript
// Track successful bookings
analytics.track('Booking Completed', {
  source: 'voiceflow',
  contactId: result.contactId,
  appointmentId: result.appointmentId
});
```
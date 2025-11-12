# Voiceflow Integration for NevatasCRM

This document provides step-by-step instructions for integrating Voiceflow with NevatasCRM's booking system.

## Overview

The integration allows website visitors to book appointments through a Voiceflow chatbot that automatically:
1. Collects visitor information (name, email, phone, company)
2. Determines preferred appointment time
3. Calls the NevatasCRM booking API
4. Creates calendar events and CRM records
5. Sends confirmation notifications

## Setup Instructions

### 1. Voiceflow Project Setup

1. **Create Voiceflow Account**
   - Sign up at [voiceflow.com](https://voiceflow.com)
   - Create a new "Assistant" project
   - Choose "Web Chat" as the platform

2. **Get Your Project ID**
   - Go to Project Settings → General
   - Copy your Project ID
   - Add it to your `.env.local` as `NEXT_PUBLIC_VOICEFLOW_PROJECT_ID`

### 2. Create the Booking Flow

Import this example flow or create manually:

#### Basic Flow Structure:
```
Welcome → Collect Name → Collect Email → Collect Phone → 
Collect Company → Collect Message → Select Time → 
Call Booking API → Show Confirmation/Error
```

### 3. API Integration Steps

#### Step 1: Set Variables
Create these variables in Voiceflow:
- `user_name` (Text)
- `user_email` (Text) 
- `user_phone` (Text)
- `user_company` (Text)
- `user_message` (Text)
- `preferred_datetime` (Text)
- `booking_response` (Object)

#### Step 2: Collect Information
Use **Capture** blocks for each field:

**Capture Name:**
```
Bot: "Hi! I'd love to help you schedule a demo. What's your name?"
Variable: user_name
Validation: Required
```

**Capture Email:**
```
Bot: "Great to meet you, {user_name}! What's your email address?"
Variable: user_email
Validation: Email format
```

**Capture Phone:**
```
Bot: "And your phone number? (Optional)"
Variable: user_phone
Validation: None (optional)
```

**Capture Company:**
```
Bot: "What company do you work for?"
Variable: user_company
Validation: None (optional)
```

**Capture Message:**
```
Bot: "Tell me a bit about what you're looking for in a CRM solution."
Variable: user_message
Validation: None (optional)
```

#### Step 3: Time Selection
Use a **Choice** block for time slots:

```
Bot: "When would you prefer to have your demo?"
Options:
- "Tomorrow at 2 PM" → Set preferred_datetime to "2024-12-01T14:00:00Z"
- "This Friday at 10 AM" → Set preferred_datetime to "2024-12-06T10:00:00Z"  
- "Next Monday at 3 PM" → Set preferred_datetime to "2024-12-09T15:00:00Z"
- "Let me pick a different time" → Go to custom time input
```

For custom time input, use a **Capture** block:
```
Bot: "Please enter your preferred date and time (e.g., 'December 1st at 2 PM')"
Variable: preferred_datetime
Note: You'll need to parse this into ISO format
```

#### Step 4: API Call
Use an **API** block to call the booking endpoint:

**API Configuration:**
```
Method: POST
URL: https://yourdomain.com/api/booking
Headers: 
  Content-Type: application/json

Body (JSON):
{
  "name": "{user_name}",
  "email": "{user_email}",
  "phone": "{user_phone}",
  "company": "{user_company}",
  "message": "{user_message}",
  "preferredDateTime": "{preferred_datetime}",
  "timeZone": "America/New_York",
  "source": "CHATBOT"
}

Response Variable: booking_response
```

#### Step 5: Handle Response
Use a **Condition** block to check the API response:

**Success Path:**
```
Condition: booking_response.success == true
Bot Message: "Perfect! Your demo is confirmed for {booking_response.appointment.startsAt}. 

You'll receive a confirmation email shortly with all the details including the meeting link.

Looking forward to showing you how NevatasCRM can transform your sales process!"
```

**Error Path:**
```
Condition: booking_response.success == false
Bot Message: "I'm sorry, that time slot isn't available. Let me connect you with our team to find an alternative time.

Please visit [yourdomain.com/book] to see all available slots, or someone will reach out to you within 24 hours.

Thanks for your interest in NevatasCRM!"
```

### 4. Advanced Features

#### A. Intent Recognition
Add these intents to improve conversation flow:

```javascript
// Greetings
"hello", "hi", "hey" → Welcome message

// Booking-related
"book", "schedule", "demo", "appointment" → Jump to booking flow

// Questions
"pricing", "features", "how does it work" → Provide info then offer booking
```

#### B. Validation Functions
Add JavaScript functions for data validation:

```javascript
// Email validation
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Phone formatting
function formatPhone(phone) {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  }
  return phone;
}

// Date parsing for natural language
function parseDateTime(input) {
  // Parse "tomorrow at 2pm", "friday at 10am", etc.
  // Return ISO string or null if invalid
}
```

#### C. Fallback Handling
Add fallback responses for when users say something unexpected:

```
Fallback Message: "I didn't quite catch that. I'm here to help you schedule a demo of our CRM system. 

Would you like to:
- Book a demo
- Learn about features  
- Speak with someone

Or you can visit [yourdomain.com/book] to schedule directly."
```

### 5. Testing

#### Test Scenarios:
1. **Happy Path**: Complete booking with all information
2. **Partial Information**: Missing phone/company (should still work)
3. **Invalid Email**: Test email validation
4. **Time Conflicts**: Test when API returns conflict error
5. **API Down**: Test when booking API is unavailable

#### Test Commands in Voiceflow:
```
// Debug variables
"show variables" → Display all current variables

// Skip to booking
"test booking" → Jump directly to API call step

// Reset conversation  
"start over" → Clear all variables and restart
```

### 6. Publishing

1. **Test in Voiceflow Prototype**
   - Use the prototype feature to test your flow
   - Check all paths and edge cases

2. **Deploy to Website**
   - The widget is already embedded in your Next.js app
   - Just update your Project ID in environment variables

3. **Monitor Performance**
   - Check Voiceflow analytics for conversation completion rates
   - Monitor `/api/booking` endpoint for success/error rates

## Complete Sample Voiceflow Flow

Here's a comprehensive flow JSON you can import into Voiceflow:

```json
{
  "version": "2.0",
  "projectId": "nevatas-crm-booking",
  "flows": {
    "main": {
      "id": "main_flow", 
      "name": "NevatasCRM Booking Assistant",
      "nodes": [
        {
          "id": "start",
          "type": "start",
          "data": { "name": "Start" },
          "next": "welcome"
        },
        {
          "id": "welcome",
          "type": "speak",
          "data": {
            "dialogs": [{
              "voice": "assistant",
              "content": "Hi! I'm here to help you schedule a meeting with our team. What's your name?"
            }]
          },
          "next": "capture_name"
        },
        {
          "id": "capture_name",
          "type": "capture",
          "data": {
            "entity": "name",
            "question": "What's your name?",
            "variable": "user_name"
          },
          "next": "ask_email"
        },
        {
          "id": "ask_email",
          "type": "speak", 
          "data": {
            "dialogs": [{
              "voice": "assistant",
              "content": "Nice to meet you, {user_name}! What's your email address?"
            }]
          },
          "next": "capture_email"
        },
        {
          "id": "capture_email",
          "type": "capture",
          "data": {
            "entity": "email",
            "question": "What's your email address?",
            "validation": {
              "type": "regex",
              "pattern": "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
              "message": "Please provide a valid email address."
            },
            "variable": "user_email"
          },
          "next": "ask_company"
        },
        {
          "id": "ask_company",
          "type": "speak",
          "data": {
            "dialogs": [{
              "voice": "assistant", 
              "content": "Great! What company do you work for?"
            }]
          },
          "next": "capture_company"
        },
        {
          "id": "capture_company",
          "type": "capture",
          "data": {
            "entity": "company",
            "question": "What company do you work for?",
            "variable": "user_company",
            "optional": true
          },
          "next": "show_time_options"
        },
        {
          "id": "show_time_options",
          "type": "choice",
          "data": {
            "question": "When would you like to schedule the meeting?",
            "choices": [
              { "name": "Tomorrow at 2 PM", "value": "tomorrow_2pm" },
              { "name": "This Friday at 10 AM", "value": "friday_10am" }, 
              { "name": "Next Week", "value": "next_week" },
              { "name": "Let me choose specific time", "value": "custom_time" }
            ],
            "variable": "preferred_timing"
          },
          "next": "book_appointment"
        },
        {
          "id": "book_appointment",
          "type": "api",
          "data": {
            "name": "Book Appointment",
            "url": "{{env.WEBHOOK_BASE_URL}}/api/booking",
            "method": "POST",
            "headers": {
              "Content-Type": "application/json",
              "Authorization": "Bearer {{env.API_KEY}}"
            },
            "body": {
              "name": "{user_name}",
              "email": "{user_email}",
              "company": "{user_company}",
              "preferredTiming": "{preferred_timing}",
              "source": "voiceflow_chatbot",
              "sessionId": "{{system.session_id}}"
            },
            "variable": "booking_response"
          },
          "success": "booking_success",
          "fail": "booking_failed"
        },
        {
          "id": "booking_success",
          "type": "speak",
          "data": {
            "dialogs": [{
              "voice": "assistant",
              "content": "Perfect! I've booked your meeting. You'll receive a confirmation email at {user_email} with all the details. Looking forward to showing you NevatasCRM!"
            }]
          },
          "next": null
        },
        {
          "id": "booking_failed",
          "type": "speak",
          "data": {
            "dialogs": [{
              "voice": "assistant", 
              "content": "I apologize, but I'm having trouble booking right now. Please visit nevatascrm.com/book to schedule manually, or our team will follow up within 24 hours. Thanks for your interest!"
            }]
          },
          "next": null
        }
      ]
    }
  },
  "entities": {
    "name": {
      "type": "text",
      "examples": ["John", "Sarah", "John Smith", "Sarah Johnson"]
    },
    "email": {
      "type": "email", 
      "examples": ["john@company.com", "sarah@business.org"]
    },
    "company": {
      "type": "text",
      "examples": ["Acme Corp", "Tech Startup", "Local Business"]
    }
  }
}
```

## Troubleshooting

### Common Issues:

1. **Widget Not Loading**
   - Check Project ID in environment variables
   - Verify Voiceflow project is published
   - Check browser console for errors

2. **API Calls Failing**
   - Verify webhook URL is correct and accessible
   - Check CORS settings if needed
   - Ensure JSON format is valid

3. **Booking Not Created**
   - Check API endpoint logs
   - Verify database connection
   - Check required environment variables

4. **Email/SMS Not Sent**
   - Verify Resend/Twilio API keys
   - Check email/phone format validation
   - Review notification service logs

### Debug Mode:
Enable debug mode in Voiceflow to see variable values and API responses during testing.

## Next Steps

1. **Analytics**: Set up tracking for booking conversion rates
2. **A/B Testing**: Test different conversation flows
3. **Personalization**: Use visitor data to customize the experience
4. **Multi-language**: Add support for different languages
5. **Advanced AI**: Integrate with Claude for more natural conversations

For additional support, refer to:
- [Voiceflow Documentation](https://docs.voiceflow.com)
- [NevatasCRM API Documentation](../README.md#api-documentation)
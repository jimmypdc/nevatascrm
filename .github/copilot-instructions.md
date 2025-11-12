# Build NevatasCRM: AI-Enhanced CRM + Voiceflow Booking Chatbot

## Mission
Create a production-ready web app that (1) provides an AI-assisted CRM for leads/contacts/pipelines/tasks and (2) embeds a Voiceflow chatbot on the marketing site that can **book appointments directly** into my calendar. The chatbot should hand off structured lead records to the CRM and confirm bookings in real time.

## Tech Stack (strongly prefer)
- Frontend: Next.js 16 (App Router) + TypeScript, TailwindCSS + shadcn/ui, Lucide icons
- Auth: NextAuth (Email + Google), session strategy “database”
- DB/ORM: PostgreSQL + Prisma
- AI: Claude via Anthropic API (server-side & background tasks), embeddings for semantic search
- Bot: Voiceflow Web Chat (widget) + Voiceflow APIs for handoffs
- Email/SMS: Resend (email) + Twilio (SMS) (abstract behind notification service)
- Storage/Infra: Vercel for web, Neon or RDS for Postgres (dev uses Docker)
- Telemetry: OpenTelemetry + basic request/LLM logging
- Testing: Playwright (E2E), Vitest (unit)
- Lint/Format: ESLint, Prettier
- Timezone default: America/New_York

## High-Level Features
1) **CRM**
   - Contacts, Companies, Deals (pipelines & stages), Activities (calls, notes, tasks), Appointments
   - Universal search (full-text + embeddings), AI summaries of long notes/emails, AI “next action” suggestions
   - Smart dedupe/merge, enrichment hooks (company domain → Clearbit-like stub, leave provider pluggable)
   - Tasks with reminders (email/SMS push), Kanban for pipeline
   - Role-based access (Admin, Agent, Viewer), audit log, soft delete

2) **AI Assistants (Claude)**
   - “Deal coach”: given contact/deal context, propose next steps & draft emails
   - “Summarizer”: compress meeting notes & emails to bullet action items
   - “Lead scorer”: simple lead score using rules + LLM rubric; store numeric score + reasons
   - “Reply drafter”: suggest replies in the email activity composer (tone: friendly, concise)

3) **Voiceflow Booking Chatbot**
   - Voiceflow widget on `/` and `/contact`
   - Intent: collect visitor name, email, phone, company, interest, preferred timeslot
   - Call internal **/api/booking** to create a calendar event and return confirmation to the bot
   - On success: write Contact + Appointment + Activity to CRM; send email/SMS confirmations
   - Fallback: if booking fails, create a high-priority task and share a manual booking link

4) **Calendar Integration**
   - Use Google Calendar OAuth for the owner account (or service account) to create events
   - Support buffers, business hours, time zone handling, double-booking protection
   - Optional: provide a public booking page `/book` as a non-chat fallback

## Data Model (Prisma)
- User(id, name, email, role, …)
- Company(id, name, domain, notes, createdById, …)
- Contact(id, firstName, lastName, email, phone, companyId, ownerId, leadScore, tags[], notes, embeddingsVector)
- Deal(id, title, companyId, contactId, ownerId, stage (enum), amount, closeDate, probability, status)
- Activity(id, type(enum: NOTE|CALL|EMAIL|MEETING|TASK), body, userId, contactId?, dealId?, scheduledAt?, status, metadata Json)
- Appointment(id, contactId, ownerId, startsAt, endsAt, calendarEventId, status(enum: CONFIRMED|CANCELLED), source(enum: CHATBOT|MANUAL))
- AuditLog(id, userId?, action, entity, entityId, diff Json)
- ApiKey(id, name, keyHash, scopes[], createdById)
- WebhookSubscription(id, url, secret, eventTypes[])

> Include proper indices (email unique, embeddings via pgvector extension), foreign keys, and soft-delete pattern (deletedAt).

## Pages (App Router)
- `/` Marketing page with Voiceflow widget
- `/signin`, `/signup`
- `/dashboard` (Overview cards: Today’s tasks, new leads, pipeline snapshot)
- `/contacts`, `/companies`, `/deals`, `/activities`, `/calendar`, `/settings`
- `/book` Public booking page (slots UI)
- AI utilities surfaced in compose modals (Summarize, Draft Reply, Next Action)

## Components
- CRM table views with column filters, saved views
- Deal Kanban board with drag-drop
- Contact drawer (right panel) with timeline and AI summary
- “Draft with AI” buttons on notes/email compose (Claude)
- Booking modal (pick date/time) + timezone awareness

## Voiceflow Integration
- Add Voiceflow Web Chat snippet to `_app` layout (or root template).
- Configure Voiceflow flow to call our **/api/booking** webhook with `name, email, phone, intent, preferredTime(s)`.
- Return payload to Voiceflow: `{ confirmed: true, startsAt, endsAt, eventId, calendarUrl }` for confirmation message.
- Log the full chat transcript to Activities (type=NOTE, metadata.bot="voiceflow").

## APIs (Next.js Route Handlers)
- `POST /api/contacts` create/update (dedupe by email/phone)
- `POST /api/deals` create/update
- `POST /api/activities` add note/call/email
- `POST /api/booking` (called by Voiceflow): validate timeslot, create Contact if needed, create Appointment, create Google Calendar event, send confirmations
- `POST /api/ai/summarize`, `POST /api/ai/next-action`, `POST /api/ai/draft-reply`, `POST /api/ai/score-lead`
- `POST /api/webhooks/voiceflow` (optional inbound events), `POST /api/webhooks/calendar`
- API key auth middleware for bot/webhook routes (HMAC header or Bearer key)

## AI Prompts (Claude)
- System prompts for each tool (coach/summarize/draft/score) with strict JSON schemas for responses; validate with Zod.
- Include retrieval: fetch last 20 Activities + current Deal/Contact; embed & re-rank; pass concise context not exceeding model limits.
- Log token counts and errors; gracefully degrade if AI unavailable.

## Booking Logic
- Business hours: M–F 9–5 ET; 30–60 min slots; 15-min buffer before/after
- Check conflicts via Google Calendar free/busy; reserve tentative, then confirm on success
- Confirmation email/SMS to visitor; owner gets an alert with lead details and chat transcript link

## Security & Compliance
- RBAC guards on server routes (Admin/Agent/Viewer)
- Rate limit on public APIs (`/api/booking`) and bot endpoints
- Secrets via environment variables; never log PII or full secrets
- Basic audit log for create/update/delete and AI actions

## DX & Scripts
- Provide full file tree scaffold and minimal implementations
- Seed script with sample companies, contacts, deals, tasks, and 5 fake bookings
- “Getting Started” README with `.env.example`:
  - DATABASE_URL
  - NEXTAUTH_SECRET
  - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
  - GOOGLE_CALENDAR_CALENDAR_ID (or use primary)
  - ANTHROPIC_API_KEY
  - VOICEFLOW_API_KEY (if needed)
  - RESEND_API_KEY, TWILIO_SID, TWILIO_AUTH, TWILIO_FROM
  - APP_BASE_URL, TZ=America/New_York

## Deliverables
1. Bootstrapped repo with all pages, API routes, Prisma schema, migrations, seed
2. Voiceflow snippet + example flow docs (JSON) and instructions to wire the webhook
3. Working booking from the chatbot to calendar with confirmations
4. AI actions (summarize, draft, next-action, score) wired with Claude
5. Tests for booking API, dedupe logic, and AI JSON schema validation

## Acceptance Criteria (must pass)
- From the homepage chatbot, I can book a slot; the event appears on Google Calendar; I get email/SMS confirmation; CRM shows Contact + Appointment + Activity with transcript reference.
- On a Contact page, clicking “Summarize” produces a concise, useful summary within 5s.
- “Draft reply” creates a polite, on-brand email with placeholders filled from context.
- Lead score appears as a number (0–100) with top 3 reasons.
- Pipeline board drag-drop updates persist; search finds contacts by name/company/notes.
- All routes guarded by auth; public APIs rate-limited and validated.

## Now do the following
1. Scaffold the full Next.js 16 app with the pages/routes above.
2. Write the Prisma schema + migration + seed script.
3. Implement the booking API end-to-end (calendar create, CRM writes, notifications).
4. Add Voiceflow widget snippet and create a sample flow JSON + webhook call example.
5. Implement AI endpoints using Anthropic; include Zod schemas & error handling.
6. Add basic tests and a README with setup steps.
7. Output the final file tree and any follow-up questions if assumptions are needed.

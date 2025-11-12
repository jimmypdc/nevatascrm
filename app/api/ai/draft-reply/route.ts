import { NextRequest, NextResponse } from "next/server";
import { auth } from '@/lib/auth';
import { prisma } from "@/lib/prisma";
import { claude } from '@/lib/ai/anthropic';
import { auditLog } from "@/lib/audit";
import { z } from "zod";
import { 
  DraftReplyRequestSchema,
  DraftReplyOutputSchema,
  validateAIResponse,
  type DraftReplyOutput 
} from '@/lib/validation/ai';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { originalMessage, context, tone, contactId, dealId } = DraftReplyRequestSchema.parse(body);

    let contextualInfo = "";
    let entityId: string | null = null;

    // Gather additional context if contact/deal provided
    if (contactId) {
      entityId = contactId;
      const contact = await prisma.contact.findUnique({
        where: { id: contactId },
        include: {
          company: true,
          activities: {
            where: { 
              deletedAt: null,
              type: { in: ["EMAIL", "CALL", "MEETING"] }
            },
            orderBy: { createdAt: "desc" },
            take: 10,
          },
          deals: {
            where: { deletedAt: null },
            orderBy: { updatedAt: "desc" },
            take: 3,
          },
        },
      });

      if (contact) {
        contextualInfo = [
          `Contact: ${contact.firstName} ${contact.lastName || ""} (${contact.email})`,
          `Company: ${contact.company?.name || "Unknown"}`,
          contact.notes ? `Notes: ${contact.notes}` : "",
          contact.deals.length > 0 ? `Active Deals: ${contact.deals.map(d => `${d.title} (${d.stage})`).join(", ")}` : "",
        ].filter(Boolean).join("\n");
      }
    } else if (dealId) {
      entityId = dealId;
      const deal = await prisma.deal.findUnique({
        where: { id: dealId },
        include: {
          contact: true,
          company: true,
          activities: {
            where: { 
              deletedAt: null,
              type: { in: ["EMAIL", "CALL", "MEETING"] }
            },
            orderBy: { createdAt: "desc" },
            take: 10,
          },
        },
      });

      if (deal) {
        contextualInfo = [
          `Deal: ${deal.title} (${deal.stage}) - $${deal.amount || 0}`,
          `Contact: ${deal.contact?.firstName || "Unknown"} ${deal.contact?.lastName || ""} (${deal.contact?.email || "No email"})`,
          `Company: ${deal.company?.name || "Unknown"}`,
          deal.description ? `Deal Description: ${deal.description}` : "",
        ].filter(Boolean).join("\n");
      }
    }

    // Generate reply with Claude
    const prompt = `Please draft a professional email reply based on the following:

ORIGINAL MESSAGE:
${originalMessage}

ADDITIONAL CONTEXT:
${context || "No additional context provided"}

${contextualInfo ? `CRM CONTEXT:\n${contextualInfo}` : ""}

TONE: ${tone}

Please draft a response that:
- Directly addresses the points raised in the original message
- Maintains a ${tone} tone throughout
- Is concise but comprehensive
- Includes appropriate next steps or calls to action
- Uses professional email formatting
- Incorporates relevant context from the CRM data when appropriate`;

    const systemPrompt = `You are a professional email assistant specializing in sales and business communication.

Draft email replies that are:
- Professional and well-structured
- Contextually appropriate to the business relationship
- Action-oriented with clear next steps
- Personalized based on available CRM context

Respond with a JSON object containing:
- subject: Suggested email subject line (if replying, start with "Re: ")
- body: Complete email body with proper formatting and structure
- tone: Confirmed tone used (professional/friendly/formal/casual)
- keyPoints: Array of main points addressed in the reply
- suggestedActions: Array of follow-up actions mentioned in the email
- confidence: Confidence level in the response quality (high/medium/low)

The email should be ready to send with minimal editing.`;

    const response = await claude.generateStructuredResponse<DraftReplyOutput>(
      prompt,
      systemPrompt,
      DraftReplyOutputSchema,
      {
        context: `draft-reply`,
        userId: session.user.id!,
        maxTokens: 1500,
      }
    );

    const aiResponse = validateAIResponse(DraftReplyOutputSchema, response.content);

    // Create activity log for AI action
    if (entityId) {
      await prisma.activity.create({
        data: {
          type: "NOTE",
          title: "AI Email Draft Generated",
          body: `AI-drafted email reply with ${tone} tone. Subject: ${aiResponse.subject}`,
          status: "COMPLETED",
          completedAt: new Date(),
          userId: session.user.id!,
          ...(contactId ? { contactId: entityId } : dealId ? { dealId: entityId } : {}),
          metadata: {
            aiAction: "draft-reply",
            draft: aiResponse,
            originalMessage: originalMessage ? originalMessage.substring(0, 500) : "", // Truncate for storage
            requestedTone: tone,
          },
        },
      });
    }

    // Audit log
    await auditLog({
      action: "AI_DRAFT_REPLY",
      entity: contactId ? "Contact" : dealId ? "Deal" : "Email",
      entityId: entityId || "standalone",
      changes: {
        tone,
        subject: aiResponse.subject,
        callToAction: aiResponse.callToAction,
      },
      userId: session.user.id!,
    });

    return NextResponse.json({
      success: true,
      data: aiResponse,
      usage: response.usage,
    });

  } catch (error) {
    console.error("Draft reply generation failed:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate email draft" },
      { status: 500 }
    );
  }
}
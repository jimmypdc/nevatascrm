import { NextRequest, NextResponse } from "next/server";
import { auth } from '@/lib/auth';
import { prisma } from "@/lib/prisma";
import { claude } from '@/lib/ai/anthropic';
import { auditLog } from "@/lib/audit";
import { z } from "zod";
import { 
  SummarizeRequestSchema, 
  SummarizeOutputSchema,
  validateAIResponse,
  type SummarizeOutput 
} from '@/lib/validation/ai';

// Type definitions for Prisma includes
type ActivityWithDetails = {
  id: string;
  type: string;
  title: string | null;
  body: string | null;
};

type DealWithDetails = {
  id: string;
  title: string;
  stage: string;
  description: string | null;
};

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsedRequest = SummarizeRequestSchema.parse(body);
    const { type } = parsedRequest;

    let contentToSummarize = "";
    let context = "";
    let entityId: string | null = null;

    // Gather content based on type
    switch (type) {
      case "contact":
        if (parsedRequest.type !== "contact") {
          return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
        }
        const contactId = parsedRequest.contactId;
        entityId = contactId;
        
        const contact = await prisma.contact.findUnique({
          where: { id: contactId },
          include: {
            company: true,
            activities: {
              where: { deletedAt: null },
              orderBy: { createdAt: "desc" },
              take: 20,
            },
            deals: {
              where: { deletedAt: null },
              orderBy: { updatedAt: "desc" },
              take: 5,
            },
          },
        });

        if (!contact) {
          return NextResponse.json({ error: "Contact not found" }, { status: 404 });
        }

        context = `Contact: ${contact.firstName} ${contact.lastName || ""} (${contact.email})${contact.company ? ` from ${contact.company.name}` : ""}`;
        contentToSummarize = [
          `Contact Notes: ${contact.notes || "No notes"}`,
          `Activities: ${contact.activities.map((a: ActivityWithDetails) => `[${a.type}] ${a.title}: ${a.body || ""}`).join("\n")}`,
          `Deals: ${contact.deals.map((d: DealWithDetails) => `${d.title} (${d.stage}): ${d.description || ""}`).join("\n")}`,
        ].filter(Boolean).join("\n\n");
        break;

      case "deal":
        if (parsedRequest.type !== "deal") {
          return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
        }
        const dealId = parsedRequest.dealId;
        entityId = dealId;

        const deal = await prisma.deal.findUnique({
          where: { id: dealId },
          include: {
            contact: true,
            company: true,
            activities: {
              where: { deletedAt: null },
              orderBy: { createdAt: "desc" },
              take: 20,
            },
          },
        });

        if (!deal) {
          return NextResponse.json({ error: "Deal not found" }, { status: 404 });
        }

        context = `Deal: ${deal.title} (${deal.stage}) - $${deal.amount || 0}`;
        contentToSummarize = [
          `Deal Description: ${deal.description || "No description"}`,
          `Contact: ${deal.contact?.firstName} ${deal.contact?.lastName || ""} (${deal.contact?.email})`,
          `Company: ${deal.company?.name || "Unknown"}`,
          `Activities: ${deal.activities.map((a: ActivityWithDetails) => `[${a.type}] ${a.title}: ${a.body || ""}`).join("\n")}`,
        ].filter(Boolean).join("\n\n");
        break;

      case "activities":
        if (parsedRequest.type !== "activities") {
          return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
        }
        // For activities, we'll fetch based on entityId and entityType
        const { entityId: activityEntityId, entityType } = parsedRequest;
        entityId = activityEntityId;

        const activities = await prisma.activity.findMany({
          where: {
            ...(entityType === "contact" ? { contactId: activityEntityId } : { dealId: activityEntityId }),
            deletedAt: null,
          },
          include: {
            contact: true,
            deal: true,
          },
          orderBy: { createdAt: "desc" },
          take: 50, // Limit activities
        });

        context = `${activities.length} activities`;
        contentToSummarize = activities
          .map((a: ActivityWithDetails) => `[${a.type}] ${a.title}: ${a.body || ""}`)
          .join("\n\n");
        break;

      case "text":
        if (parsedRequest.type !== "text") {
          return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
        }
        contentToSummarize = parsedRequest.content;
        context = "Provided text";
        break;

      default:
        return NextResponse.json({ error: "Invalid summarization type" }, { status: 400 });
    }

    if (!contentToSummarize.trim()) {
      return NextResponse.json({ error: "No content to summarize" }, { status: 400 });
    }

    // Generate summary with Claude
    const prompt = `You are an AI assistant helping with CRM data analysis. Please analyze and summarize the following ${context}:

${contentToSummarize}

Focus on:
- Key business outcomes and decisions
- Important dates and deadlines  
- Next steps and action items
- Relationship status and sentiment
- Deal progression and obstacles`;

    const systemPrompt = `You are an AI assistant specialized in CRM data analysis and summarization.

Respond with a JSON object containing:
- summary: A clear, comprehensive summary (2-3 sentences)
- keyPoints: Array of 3-8 most important bullet points  
- nextActions: Array of 2-5 specific, actionable next steps
- priority: Overall priority level (low/medium/high)
- sentiment: Overall relationship sentiment (positive/neutral/negative) if applicable`;

    const response = await claude.generateStructuredResponse<SummarizeOutput>(
      prompt,
      systemPrompt,
      SummarizeOutputSchema,
      {
        context: `summarize-${type}`,
        userId: session.user.id!,
        maxTokens: 2000,
      }
    );

    const aiResponse = validateAIResponse(SummarizeOutputSchema, response.content);

    // Create activity log for AI action
    if (entityId && (type === "contact" || type === "deal")) {
      await prisma.activity.create({
        data: {
          type: "NOTE",
          title: "AI Summary Generated",
          body: `AI-generated summary: ${aiResponse.summary}`,
          status: "COMPLETED",
          completedAt: new Date(),
          userId: session.user.id!,
          ...(type === "contact" ? { contactId: entityId } : { dealId: entityId }),
          metadata: {
            aiAction: "summarize",
            summary: aiResponse,
            inputType: type,
          },
        },
      });
    }

    // Audit log
    await auditLog({
      action: "AI_SUMMARIZE",
      entity: type === "contact" ? "Contact" : type === "deal" ? "Deal" : "Activity",
      entityId: entityId || "text",
      changes: {
        type,
        summaryGenerated: true,
        keyPointsCount: aiResponse.keyPoints.length,
      },
      userId: session.user.id!,
    });

    return NextResponse.json({
      success: true,
      ...aiResponse,
      metadata: {
        inputLength: contentToSummarize.length,
        processingTime: new Date().toISOString(),
      },
    });

  } catch (error) {
    console.error("AI summarize error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
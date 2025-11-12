import { NextRequest, NextResponse } from "next/server";
import { auth } from '@/lib/auth';
import { prisma } from "@/lib/prisma";
import { claude } from '@/lib/ai/anthropic';
import { auditLog } from "@/lib/audit";
import { z } from "zod";
import { 
  NextActionRequestSchema,
  NextActionOutputSchema,
  validateAIResponse,
  type NextActionOutput 
} from '@/lib/validation/ai';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { contactId, dealId, context: additionalContext, includeActivities } = NextActionRequestSchema.parse(body);

    let contextData = "";
    let entityDescription = "";
    let entityId: string | null = null;
    let entityType: "contact" | "deal" | null = null;

    // Gather context based on what's provided
    if (contactId) {
      entityId = contactId;
      entityType = "contact";

      const contact = await prisma.contact.findUnique({
        where: { id: contactId },
        include: {
          company: true,
          activities: includeActivities ? {
            where: { deletedAt: null },
            orderBy: { createdAt: "desc" },
            take: 20,
          } : false,
          deals: {
            where: { deletedAt: null },
            orderBy: { updatedAt: "desc" },
            take: 10,
          },
        },
      });

      if (!contact) {
        return NextResponse.json({ error: "Contact not found" }, { status: 404 });
      }

      entityDescription = `Contact: ${contact.firstName} ${contact.lastName || ""} (${contact.email})${contact.company ? ` from ${contact.company.name}` : ""}`;
      
      const recentActivities = contact.activities ? contact.activities.slice(0, 10) : [];
      const activeDeals = contact.deals.filter(d => d.stage !== "CLOSED_WON" && d.stage !== "CLOSED_LOST");

      contextData = [
        `Contact Information:`,
        `- Name: ${contact.firstName} ${contact.lastName || ""}`,
        `- Email: ${contact.email}`,
        `- Phone: ${contact.phone || "Not provided"}`,
        `- Company: ${contact.company?.name || "Unknown"}`,
        `- Lead Score: ${contact.leadScore || "Not scored"}`,
        `- Notes: ${contact.notes || "No notes"}`,
        ...(additionalContext ? [`- Additional Context: ${additionalContext}`] : []),
        ``,
        ...(recentActivities.length > 0 ? [
          `Recent Activities (last ${recentActivities.length}):`,
          ...recentActivities.map(a => `- [${a.type}] ${a.title}: ${a.body || "No details"}`),
          ``
        ] : []),
        `Active Deals (${activeDeals.length}):`,
        ...activeDeals.map(d => `- ${d.title} (${d.stage}): $${d.amount || 0} - ${d.description || "No description"}`),
      ].join("\n");

    } else if (dealId) {
      entityId = dealId;
      entityType = "deal";

      const deal = await prisma.deal.findUnique({
        where: { id: dealId },
        include: {
          contact: true,
          company: true,
          activities: includeActivities ? {
            where: { deletedAt: null },
            orderBy: { createdAt: "desc" },
            take: 20,
          } : false,
        },
      });

      if (!deal) {
        return NextResponse.json({ error: "Deal not found" }, { status: 404 });
      }

      entityDescription = `Deal: ${deal.title} (${deal.stage}) - $${deal.amount || 0}`;
      
      const dealActivities = deal.activities ? deal.activities.slice(0, 15) : [];
      
      contextData = [
        `Deal Information:`,
        `- Title: ${deal.title}`,
        `- Stage: ${deal.stage}`,
        `- Amount: $${deal.amount || 0}`,
        `- Probability: ${deal.probability || 0}%`,
        `- Expected Close: ${deal.closeDate ? new Date(deal.closeDate).toLocaleDateString() : "Not set"}`,
        `- Status: ${deal.status}`,
        `- Description: ${deal.description || "No description"}`,
        ...(additionalContext ? [`- Additional Context: ${additionalContext}`] : []),
        ``,
        `Contact: ${deal.contact?.firstName || "Unknown"} ${deal.contact?.lastName || ""} (${deal.contact?.email || "No email"})`,
        `Company: ${deal.company?.name || "Unknown"}`,
        ``,
        ...(dealActivities.length > 0 ? [
          `Recent Activities (last ${dealActivities.length}):`,
          ...dealActivities.map(a => `- [${a.type}] ${a.title}: ${a.body || "No details"}`),
        ] : []),
      ].join("\n");

    } else {
      return NextResponse.json({ error: "Either contactId or dealId is required" }, { status: 400 });
    }

    // Generate next actions with Claude
    const prompt = `Based on the following CRM context, suggest the next best actions to advance this ${entityType}:

${contextData}

Consider:
- Current stage/status and natural progression
- Recent activity patterns and momentum
- Gaps in communication or follow-up
- Opportunities to add value or move things forward
- Urgency based on timing and deal potential
- Relationship building opportunities

Please provide specific, actionable next steps that a sales professional could immediately implement.`;

    const systemPrompt = `You are an expert sales coach and CRM consultant specializing in relationship management and deal progression.

Analyze the provided context and suggest the most effective next actions. Respond with a JSON object containing:
- nextActions: Array of 3-6 specific, actionable next steps (each 1-2 sentences)
- priority: Overall priority level (low/medium/high) 
- reasoning: Brief explanation (2-3 sentences) of why these actions are recommended
- timeline: Suggested timeframe (immediate/this_week/next_week/this_month)
- expectedOutcome: What success looks like for these actions

Focus on:
- Concrete actions that can be taken today/this week
- Advancing the relationship or deal to the next stage
- Addressing any gaps or missed opportunities
- Building momentum and engagement`;

    const response = await claude.generateStructuredResponse<NextActionOutput>(
      prompt,
      systemPrompt,
      NextActionOutputSchema,
      {
        context: `next-action-${entityType}`,
        userId: session.user.id!,
        maxTokens: 2000,
      }
    );

    const aiResponse = validateAIResponse(NextActionOutputSchema, response.content);

    // Create activity log for AI action
    if (entityId) {
      await prisma.activity.create({
        data: {
          type: "NOTE",
          title: "AI Next Actions Generated",
          body: `AI-suggested next actions: ${aiResponse.suggestions.map(s => s.title).join(", ")}`,
          status: "COMPLETED",
          completedAt: new Date(),
          userId: session.user.id!,
          ...(entityType === "contact" ? { contactId: entityId } : { dealId: entityId }),
          metadata: {
            aiAction: "next-action",
            suggestions: aiResponse,
            inputType: entityType,
          },
        },
      });
    }

    // Audit log
    await auditLog({
      action: "AI_NEXT_ACTION",
      entity: entityType === "contact" ? "Contact" : "Deal",
      entityId: entityId || "unknown",
      changes: {
        entityType,
        suggestions: aiResponse.suggestions,
      },
      userId: session.user.id!,
    });

    return NextResponse.json({
      success: true,
      data: aiResponse,
      entityDescription,
      usage: response.usage,
    });

  } catch (error) {
    console.error("Next action generation failed:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate next actions" },
      { status: 500 }
    );
  }
}
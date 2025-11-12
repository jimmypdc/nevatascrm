import { NextRequest, NextResponse } from "next/server";
import { auth } from '@/lib/auth';
import { prisma } from "@/lib/prisma";
import { claude } from '@/lib/ai/anthropic';
import { auditLog } from "@/lib/audit";
import { z } from "zod";
import { 
  LeadScoreRequestSchema,
  LeadScoreOutputSchema,
  validateAIResponse,
  type LeadScoreOutput 
} from '@/lib/validation/ai';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { contactId } = LeadScoreRequestSchema.parse(body);

    // Fetch contact with comprehensive data
    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: {
        company: true,
        activities: {
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 50,
        },
        deals: {
          where: { deletedAt: null },
          orderBy: { updatedAt: "desc" },
        },
        owner: {
          select: { name: true, email: true },
        },
      },
    });

    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    // Prepare comprehensive data for scoring
    const activityCounts = contact.activities.reduce((acc, activity) => {
      acc[activity.type] = (acc[activity.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const dealMetrics = {
      totalDeals: contact.deals.length,
      totalValue: contact.deals.reduce((sum, deal) => sum + Number(deal.amount || 0), 0),
      wonDeals: contact.deals.filter(d => d.stage === "CLOSED_WON").length,
      activeDeals: contact.deals.filter(d => d.stage !== "CLOSED_WON" && d.stage !== "CLOSED_LOST").length,
      averageDealSize: contact.deals.length > 0 ? contact.deals.reduce((sum, deal) => sum + Number(deal.amount || 0), 0) / contact.deals.length : 0,
    };

    const recentActivity = contact.activities.filter(a => {
      const activityDate = new Date(a.createdAt);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return activityDate > thirtyDaysAgo;
    });

    const leadAge = Math.floor((new Date().getTime() - new Date(contact.createdAt).getTime()) / (1000 * 60 * 60 * 24));

    const contextData = [
      `CONTACT PROFILE:`,
      `- Name: ${contact.firstName} ${contact.lastName || ""}`,
      `- Email: ${contact.email || "Not provided"} (Domain: ${contact.email?.split("@")[1] || "unknown"})`,
      `- Phone: ${contact.phone || "Not provided"}`,
      `- Company: ${contact.company?.name || "Unknown"} (Domain: ${contact.company?.domain || "unknown"})`,
      `- Lead Age: ${leadAge} days`,
      `- Current Lead Score: ${contact.leadScore || "Not scored"}`,
      `- Tags: ${contact.tags?.length > 0 ? contact.tags.join(", ") : "None"}`,
      `- Notes: ${contact.notes ? contact.notes.substring(0, 300) : "No notes"}`,
      ``,
      `ENGAGEMENT METRICS:`,
      `- Total Activities: ${contact.activities.length}`,
      `- Recent Activity (30 days): ${recentActivity.length}`,
      `- Activity Breakdown: ${Object.entries(activityCounts).map(([type, count]) => `${type}: ${count}`).join(", ") || "None"}`,
      ``,
      `DEAL HISTORY:`,
      `- Total Deals: ${dealMetrics.totalDeals}`,
      `- Total Deal Value: $${dealMetrics.totalValue.toLocaleString()}`,
      `- Won Deals: ${dealMetrics.wonDeals}`,
      `- Active Deals: ${dealMetrics.activeDeals}`,
      `- Average Deal Size: $${Math.round(dealMetrics.averageDealSize).toLocaleString()}`,
      ``,
      `RECENT INTERACTIONS:`,
      ...contact.activities.slice(0, 10).map(a => 
        `- [${a.type}] ${a.title}: ${(a.body || "").substring(0, 100)}${a.body && a.body.length > 100 ? "..." : ""}`
      ),
    ].join("\n");

    // Generate lead score with Claude
    const prompt = `Based on the comprehensive contact data below, calculate a lead score from 0-100 and provide detailed reasoning.

${contextData}

Consider these scoring factors:
- Company Profile: Size, industry, domain authority, growth potential
- Engagement Level: Frequency, recency, and quality of interactions
- Deal History: Past purchases, deal sizes, win rates, current pipeline
- Contact Quality: Job title, decision-making authority, responsiveness
- Fit Indicators: Budget authority, demonstrated need, timeline urgency
- Risk Factors: Long silence periods, competitor mentions, budget concerns

Scoring Guidelines:
- 0-25: Poor fit or inactive lead
- 26-50: Low quality lead with some potential
- 51-75: Good quality lead worth pursuing
- 76-100: High-value, hot lead requiring immediate attention`;

    const systemPrompt = `You are an expert sales qualification analyst specializing in B2B lead scoring and sales opportunity assessment.

Analyze the provided contact data and calculate a comprehensive lead score. Respond with a JSON object containing:
- score: Numeric score from 0-100 (integer)
- grade: Letter grade (A+, A, B+, B, C+, C, D, F) based on score ranges
- reasoning: Array of 3-7 key factors that influenced the score (each 1-2 sentences)
- strengths: Array of 2-5 positive indicators 
- concerns: Array of 2-5 potential red flags or areas of concern
- recommendation: Specific next action recommendation (pursue_aggressively/nurture_relationship/monitor/deprioritize)
- confidence: Confidence in the scoring assessment (high/medium/low)

Be objective and data-driven. Consider both quantitative metrics and qualitative indicators.`;

    const response = await claude.generateStructuredResponse<LeadScoreOutput>(
      prompt,
      systemPrompt,
      LeadScoreOutputSchema,
      {
        context: `lead-score-${contactId}`,
        userId: session.user.id!,
        maxTokens: 2000,
      }
    );

    const aiResponse = validateAIResponse(LeadScoreOutputSchema, response.content);

    // Update contact with new lead score
    await prisma.contact.update({
      where: { id: contactId },
      data: {
        leadScore: aiResponse.score,
        updatedAt: new Date(),
      },
    });

    // Create activity log for AI action
    await prisma.activity.create({
      data: {
        type: "NOTE",
        title: "AI Lead Score Updated",
        body: `Lead score updated to ${aiResponse.score} (${aiResponse.category}). Key reasons: ${aiResponse.reasons.slice(0, 2).map(r => r.factor).join(", ")}`,
        status: "COMPLETED",
        completedAt: new Date(),
        userId: session.user.id!,
        contactId: contactId,
        metadata: {
          aiAction: "lead-score",
          previousScore: contact.leadScore,
          newScore: aiResponse.score,
          assessment: aiResponse,
        },
      },
    });

    // Audit log
    await auditLog({
      action: "AI_LEAD_SCORE",
      entity: "Contact",
      entityId: contactId,
      changes: {
        previousScore: contact.leadScore,
        newScore: aiResponse.score,
        category: aiResponse.category,
        recommendations: aiResponse.recommendations,
      },
      userId: session.user.id!,
    });

    return NextResponse.json({
      success: true,
      data: aiResponse,
      previousScore: contact.leadScore,
      usage: response.usage,
    });

  } catch (error) {
    console.error("Lead scoring failed:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate lead score" },
      { status: 500 }
    );
  }
}
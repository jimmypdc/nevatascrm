import { z } from 'zod';

// Base AI request schemas
export const AIBaseRequestSchema = z.object({
  contactId: z.string().optional(),
  dealId: z.string().optional(),
  userId: z.string().optional(),
});

// Summarize endpoint schemas
export const SummarizeRequestSchema = z.union([
  z.object({
    type: z.literal('contact'),
    contactId: z.string(),
  }),
  z.object({
    type: z.literal('deal'),
    dealId: z.string(),
  }),
  z.object({
    type: z.literal('activities'),
    entityId: z.string(),
    entityType: z.enum(['contact', 'deal']),
  }),
  z.object({
    type: z.literal('text'),
    content: z.string().max(10000),
  }),
]);

export const SummarizeOutputSchema = z.object({
  summary: z.string(),
  keyPoints: z.array(z.string()).max(10),
  nextActions: z.array(z.string()).max(5),
  priority: z.enum(['low', 'medium', 'high']),
  sentiment: z.enum(['positive', 'neutral', 'negative']).optional(),
});

// Next Action endpoint schemas
export const NextActionRequestSchema = z.object({
  contactId: z.string().optional(),
  dealId: z.string().optional(),
  context: z.string().optional(),
  includeActivities: z.boolean().default(true),
});

export const NextActionOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      priority: z.enum(['low', 'medium', 'high']),
      estimatedTime: z.string(), // e.g., "15 minutes"
      category: z.enum(['email', 'call', 'meeting', 'follow-up', 'research', 'proposal']),
      reason: z.string(),
    })
  ).max(5),
  reasoning: z.string(),
});

// Draft Reply endpoint schemas
export const DraftReplyRequestSchema = z.object({
  contactId: z.string().optional(),
  dealId: z.string().optional(),
  originalMessage: z.string().optional(),
  context: z.string().optional(),
  tone: z.enum(['professional', 'friendly', 'urgent', 'casual']).default('professional'),
  purpose: z.enum(['follow-up', 'proposal', 'meeting-request', 'update', 'response']).default('response'),
  includeContactInfo: z.boolean().default(true),
});

export const DraftReplyOutputSchema = z.object({
  subject: z.string(),
  body: z.string(),
  tone: z.string(),
  keyPoints: z.array(z.string()),
  callToAction: z.string().optional(),
  alternatives: z.array(
    z.object({
      subject: z.string(),
      opening: z.string(),
    })
  ).max(2),
});

// Lead Scoring endpoint schemas
export const LeadScoreRequestSchema = z.object({
  contactId: z.string(),
  includeActivities: z.boolean().default(true),
  includeDealHistory: z.boolean().default(true),
});

export const LeadScoreOutputSchema = z.object({
  score: z.number().min(0).max(100),
  category: z.enum(['cold', 'warm', 'hot', 'qualified']),
  reasons: z.array(
    z.object({
      factor: z.string(),
      impact: z.enum(['positive', 'negative', 'neutral']),
      weight: z.number().min(0).max(10),
      description: z.string(),
    })
  ).max(10),
  recommendations: z.array(z.string()).max(5),
  confidence: z.number().min(0).max(100),
  lastUpdated: z.string(),
});

// Conversation Analysis Schema
export const ConversationAnalysisRequestSchema = z.object({
  transcript: z.string(),
  participantEmails: z.array(z.string()).optional(),
});

export const ConversationAnalysisOutputSchema = z.object({
  summary: z.string(),
  actionItems: z.array(
    z.object({
      task: z.string(),
      assignee: z.string().optional(),
      priority: z.enum(['low', 'medium', 'high']),
      dueDate: z.string().optional(),
    })
  ),
  keyDecisions: z.array(z.string()),
  nextMeeting: z.object({
    suggested: z.boolean(),
    reason: z.string().optional(),
    topics: z.array(z.string()).optional(),
  }),
  sentiment: z.object({
    overall: z.enum(['positive', 'neutral', 'negative']),
    participants: z.record(z.enum(['positive', 'neutral', 'negative'])).optional(),
  }),
});

// Email Enhancement Schema
export const EmailEnhancementRequestSchema = z.object({
  emailContent: z.string(),
  action: z.enum(['improve', 'shorten', 'formalize', 'casualize', 'clarify']),
  targetAudience: z.enum(['executive', 'peer', 'client', 'internal', 'prospect']).default('client'),
});

export const EmailEnhancementOutputSchema = z.object({
  enhancedContent: z.string(),
  improvements: z.array(z.string()),
  originalLength: z.number(),
  enhancedLength: z.number(),
  readabilityScore: z.number().optional(),
});

// Company Research Schema
export const CompanyResearchRequestSchema = z.object({
  companyName: z.string(),
  domain: z.string().optional(),
  focusAreas: z.array(z.enum(['financials', 'leadership', 'news', 'competitors', 'products'])).default(['news', 'leadership']),
});

export const CompanyResearchOutputSchema = z.object({
  companyName: z.string(),
  summary: z.string(),
  keyExecutives: z.array(
    z.object({
      name: z.string(),
      title: z.string(),
      background: z.string().optional(),
    })
  ).optional(),
  recentNews: z.array(
    z.object({
      title: z.string(),
      summary: z.string(),
      relevance: z.enum(['high', 'medium', 'low']),
    })
  ).optional(),
  businessInsights: z.array(z.string()),
  engagementSuggestions: z.array(z.string()),
  lastUpdated: z.string(),
});

// Type exports for TypeScript usage
export type SummarizeRequest = z.infer<typeof SummarizeRequestSchema>;
export type SummarizeOutput = z.infer<typeof SummarizeOutputSchema>;
export type NextActionRequest = z.infer<typeof NextActionRequestSchema>;
export type NextActionOutput = z.infer<typeof NextActionOutputSchema>;
export type DraftReplyRequest = z.infer<typeof DraftReplyRequestSchema>;
export type DraftReplyOutput = z.infer<typeof DraftReplyOutputSchema>;
export type LeadScoreRequest = z.infer<typeof LeadScoreRequestSchema>;
export type LeadScoreOutput = z.infer<typeof LeadScoreOutputSchema>;
export type ConversationAnalysisRequest = z.infer<typeof ConversationAnalysisRequestSchema>;
export type ConversationAnalysisOutput = z.infer<typeof ConversationAnalysisOutputSchema>;
export type EmailEnhancementRequest = z.infer<typeof EmailEnhancementRequestSchema>;
export type EmailEnhancementOutput = z.infer<typeof EmailEnhancementOutputSchema>;
export type CompanyResearchRequest = z.infer<typeof CompanyResearchRequestSchema>;
export type CompanyResearchOutput = z.infer<typeof CompanyResearchOutputSchema>;

// Validation helpers
export function validateAIResponse<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`AI response validation failed: ${error.errors.map(e => e.message).join(', ')}`);
    }
    throw error;
  }
}

// Rate limiting schema for AI endpoints
export const AIRateLimitSchema = z.object({
  maxRequestsPerHour: z.number().default(100),
  maxRequestsPerDay: z.number().default(1000),
  maxTokensPerRequest: z.number().default(4000),
});

export type AIRateLimit = z.infer<typeof AIRateLimitSchema>;
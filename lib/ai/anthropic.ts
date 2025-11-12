import Anthropic from '@anthropic-ai/sdk';
import { auditLog } from '@/lib/audit';
import { z } from 'zod';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ClaudeUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost?: number;
}

export interface ClaudeResponse<T = unknown> {
  content: T;
  usage: ClaudeUsage;
  model: string;
  requestId?: string;
}

export interface ClaudeOptions {
  maxRetries?: number;
  temperature?: number;
  maxTokens?: number;
  model?: string;
  userId?: string;
  context?: string;
}

// Claude model pricing (per 1M tokens as of 2024)
const MODEL_PRICING = {
  'claude-3-5-sonnet-20241022': { input: 3, output: 15 },
  'claude-3-5-haiku-20241022': { input: 1, output: 5 },
  'claude-3-opus-20240229': { input: 15, output: 75 },
};

/**
 * Calculate estimated cost for token usage
 */
function calculateCost(usage: ClaudeUsage, model: string): number {
  const pricing = MODEL_PRICING[model as keyof typeof MODEL_PRICING];
  if (!pricing) return 0;
  
  const inputCost = (usage.inputTokens / 1000000) * pricing.input;
  const outputCost = (usage.outputTokens / 1000000) * pricing.output;
  
  return inputCost + outputCost;
}

/**
 * Log AI usage for monitoring and cost tracking
 */
async function logAIUsage(
  operation: string,
  usage: ClaudeUsage,
  model: string,
  userId?: string,
  success: boolean = true
) {
  try {
    await auditLog({
      action: 'AI_REQUEST',
      entity: 'Claude',
      entityId: operation,
      changes: {
        operation,
        model,
        usage,
        cost: usage.cost,
        success,
        timestamp: new Date().toISOString(),
      },
      userId: userId || 'system',
    });
  } catch (error) {
    console.warn('Failed to log AI usage:', error);
  }
}

/**
 * Enhanced Claude client with retry logic, usage tracking, and error handling
 */
export class ClaudeClient {
  private defaultOptions: ClaudeOptions = {
    maxRetries: 3,
    temperature: 0.7,
    maxTokens: 4000,
    model: 'claude-3-5-sonnet-20241022',
  };

  /**
   * Send a message to Claude with enhanced error handling and retry logic
   */
  async sendMessage<T = unknown>(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
    systemPrompt?: string,
    options: ClaudeOptions = {}
  ): Promise<ClaudeResponse<T>> {
    const opts = { ...this.defaultOptions, ...options };
    let lastError: Error;

    for (let attempt = 1; attempt <= (opts.maxRetries || 3); attempt++) {
      try {
        const request: Anthropic.MessageCreateParams = {
          model: opts.model!,
          max_tokens: opts.maxTokens!,
          temperature: opts.temperature,
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
        };

        if (systemPrompt) {
          request.system = systemPrompt;
        }

        const response = await anthropic.messages.create(request);

        // Extract text content
        const textContent = response.content
          .filter(block => block.type === 'text')
          .map(block => (block as Anthropic.TextBlock).text)
          .join('\n');

        // Calculate usage and cost
        const usage: ClaudeUsage = {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
          totalTokens: response.usage.input_tokens + response.usage.output_tokens,
          cost: calculateCost({
            inputTokens: response.usage.input_tokens,
            outputTokens: response.usage.output_tokens,
            totalTokens: response.usage.input_tokens + response.usage.output_tokens,
          }, opts.model!),
        };

        const result: ClaudeResponse<T> = {
          content: textContent as T,
          usage,
          model: opts.model!,
          requestId: response.id,
        };

        // Log successful usage
        await logAIUsage(
          opts.context || 'unknown',
          usage,
          opts.model!,
          opts.userId,
          true
        );

        return result;

      } catch (error) {
        lastError = error as Error;
        
        // Log failed attempt
        await logAIUsage(
          opts.context || 'unknown',
          { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
          opts.model!,
          opts.userId,
          false
        );

        console.warn(`Claude API attempt ${attempt} failed:`, error);

        // Don't retry on certain errors
        if (error instanceof Anthropic.AuthenticationError ||
            error instanceof Anthropic.PermissionDeniedError) {
          throw error;
        }

        // Wait before retrying
        if (attempt < (opts.maxRetries || 3)) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    throw new Error(`Claude API failed after ${opts.maxRetries} attempts: ${lastError!.message}`);
  }

  /**
   * Generate structured JSON response with schema validation
   */
  async generateStructuredResponse<T = unknown>(
    prompt: string,
    systemPrompt: string,
    schema: z.ZodSchema<T>,
    options: ClaudeOptions = {}
  ): Promise<ClaudeResponse<T>> {
    const enhancedSystemPrompt = `${systemPrompt}

CRITICAL: Your response must be valid JSON that matches the expected schema. Do not include any explanation or markdown formatting - only the raw JSON object.

Ensure your response is properly formatted JSON that can be parsed directly.`;

    const messages = [
      {
        role: 'user' as const,
        content: prompt,
      },
    ];

    try {
      const response = await this.sendMessage<string>(messages, enhancedSystemPrompt, {
        ...options,
        temperature: 0.3, // Lower temperature for more consistent JSON
      });

      // Parse and validate JSON response
      let parsedContent: T;
      try {
        // Extract JSON from response (handle potential markdown wrapping)
        const jsonMatch = response.content.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : response.content;
        parsedContent = JSON.parse(jsonString);
      } catch {
        throw new Error(`Invalid JSON response from Claude: ${response.content}`);
      }

      // Validate against schema
      const validatedContent = schema.parse(parsedContent);

      return {
        ...response,
        content: validatedContent,
      };

    } catch (error) {
      console.error('Structured response generation failed:', error);
      throw error;
    }
  }

  /**
   * Get embeddings for text (placeholder - Anthropic doesn't provide embeddings)
   * In production, you might use OpenAI or other embedding providers
   */
  async getEmbeddings(texts: string[]): Promise<number[][]> {
    // Placeholder implementation
    // TODO: Implement with actual embedding provider (OpenAI, Cohere, etc.)
    console.warn('Embeddings not implemented - returning mock data');
    return texts.map(() => Array.from({ length: 1536 }, () => Math.random()));
  }
}

// Export singleton instance
export const claude = new ClaudeClient();
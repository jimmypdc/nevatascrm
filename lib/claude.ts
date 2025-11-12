import Anthropic from "@anthropic-ai/sdk";

export function createClaudeClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable is required");
  }

  return new Anthropic({
    apiKey,
  });
}

export type ClaudeModel = "claude-3-haiku-20240307" | "claude-3-sonnet-20240229" | "claude-3-opus-20240229";

export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ClaudeResponse {
  id: string;
  content: Array<{
    type: string;
    text: string;
  }>;
  model: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}
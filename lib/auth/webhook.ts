import { NextRequest } from "next/server";
import crypto from "crypto";

/**
 * API Key authentication middleware for webhook routes
 */
export function authenticateApiKey(req: NextRequest): boolean {
  const authHeader = req.headers.get("authorization");
  const apiKey = process.env.VOICEFLOW_API_KEY || process.env.WEBHOOK_API_KEY;

  if (!apiKey) {
    console.warn("No API key configured for webhook authentication");
    return false;
  }

  // Support Bearer token format
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    return token === apiKey;
  }

  // Support direct API key in header
  const apiKeyHeader = req.headers.get("x-api-key");
  if (apiKeyHeader) {
    return apiKeyHeader === apiKey;
  }

  return false;
}

/**
 * HMAC signature verification for secure webhooks
 */
export function verifyHmacSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  try {
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");
    
    // Compare signatures in constant time to prevent timing attacks
    return crypto.timingSafeEqual(
      Buffer.from(`sha256=${expectedSignature}`, "utf8"),
      Buffer.from(signature, "utf8")
    );
  } catch (error) {
    console.error("HMAC verification failed:", error);
    return false;
  }
}

/**
 * Rate limiting for webhook endpoints
 */
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export function isRateLimited(
  identifier: string,
  maxRequests = 60,
  windowMs = 60000
): boolean {
  const now = Date.now();
  const windowStart = now - windowMs;
  
  const current = requestCounts.get(identifier);
  
  if (!current || current.resetTime < windowStart) {
    // New window or expired window
    requestCounts.set(identifier, { count: 1, resetTime: now + windowMs });
    return false;
  }
  
  if (current.count >= maxRequests) {
    return true;
  }
  
  current.count++;
  return false;
}

/**
 * Get client IP address from request
 */
export function getClientIp(req: NextRequest): string {
  // Check various headers that might contain the real IP
  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const cfConnectingIp = req.headers.get("cf-connecting-ip");
  
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwarded.split(",")[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }
  
  if (cfConnectingIp) {
    return cfConnectingIp;
  }
  
  // Fallback to connection IP (may be proxy IP)
  return req.ip || "unknown";
}

/**
 * Enhanced webhook authentication middleware
 */
export function authenticateWebhook(req: NextRequest, body?: string): {
  success: boolean;
  error?: string;
  clientIp: string;
} {
  const clientIp = getClientIp(req);
  
  // Check rate limiting first
  if (isRateLimited(clientIp, 30, 60000)) {
    return {
      success: false,
      error: "Rate limit exceeded",
      clientIp,
    };
  }
  
  // Check HMAC signature if secret is configured
  const webhookSecret = process.env.VOICEFLOW_WEBHOOK_SECRET;
  if (webhookSecret && body) {
    const signature = req.headers.get("x-voiceflow-signature") || req.headers.get("x-signature");
    
    if (!signature) {
      return {
        success: false,
        error: "Missing webhook signature",
        clientIp,
      };
    }
    
    if (!verifyHmacSignature(body, signature, webhookSecret)) {
      return {
        success: false,
        error: "Invalid webhook signature",
        clientIp,
      };
    }
  }
  
  // Check API key authentication
  if (!authenticateApiKey(req)) {
    return {
      success: false,
      error: "Invalid or missing API key",
      clientIp,
    };
  }
  
  return {
    success: true,
    clientIp,
  };
}
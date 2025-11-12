import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auditLog } from '@/lib/audit';
import { VoiceflowWebhookSchema } from '@/lib/validation/booking';
import crypto from 'crypto';

// Validate Voiceflow webhook signature
function validateWebhookSignature(request: NextRequest, body: string): boolean {
  const signature = request.headers.get('x-voiceflow-signature');
  const secret = process.env.VOICEFLOW_WEBHOOK_SECRET;
  
  if (!signature || !secret) {
    return false;
  }
  
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');
    
  return signature === `sha256=${expectedSignature}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    
    // Validate webhook signature for security
    if (!validateWebhookSignature(request, body)) {
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401 }
      );
    }

    const webhookData = VoiceflowWebhookSchema.parse(JSON.parse(body));
    
    // Find admin user to associate transcript with
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      console.warn('No admin user found for transcript storage');
      return NextResponse.json({ success: true });
    }

    // Try to find associated contact by email if provided in metadata
    let contactId = null;
    if (webhookData.metadata?.email) {
      const contact = await prisma.contact.findFirst({
        where: { email: webhookData.metadata.email as string },
      });
      contactId = contact?.id;
    }

    // Store the chat transcript as an activity
    await prisma.activity.create({
      data: {
        type: 'CHAT_TRANSCRIPT',
        body: webhookData.transcript,
        userId: adminUser.id,
        contactId,
        status: 'COMPLETED',
        metadata: {
          voiceflowSessionId: webhookData.sessionId,
          voiceflowUserId: webhookData.userId,
          intent: webhookData.intent,
          entities: webhookData.entities,
          timestamp: webhookData.timestamp,
          source: 'voiceflow',
        },
      },
    });

    // Log the webhook receipt
    await auditLog({
      action: 'VOICEFLOW_TRANSCRIPT_RECEIVED',
      entity: 'Activity',
      entityId: webhookData.sessionId,
      userId: adminUser.id,
      metadata: {
        sessionId: webhookData.sessionId,
        intent: webhookData.intent,
        contactId,
      },
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Voiceflow webhook error:', error);
    
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
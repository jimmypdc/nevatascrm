import { createClaudeClient } from '@/lib/ai/anthropic';
import { SummarizeOutputSchema } from '@/lib/validation/ai';

async function testClaudeIntegration() {
  try {
    console.log('Testing Claude AI Integration...\n');

    const claude = createClaudeClient();

    // Test basic message sending
    console.log('1. Testing basic message...');
    const basicResponse = await claude.sendMessage(
      'Please respond with a simple greeting and confirmation that you can help with CRM tasks.'
    );
    console.log('✅ Basic message test passed');
    console.log(`Response: ${basicResponse.content}`);
    console.log(`Tokens used: ${basicResponse.usage.totalTokens}\n`);

    // Test structured response
    console.log('2. Testing structured response...');
    const structuredResponse = await claude.generateStructuredResponse(
      'Please summarize this CRM contact: John Doe (john@example.com), Software Engineer at TechCorp. Recently had 3 meetings about implementing new CRM features. Interested in premium plan.',
      'You are a CRM assistant. Summarize contact information in the specified JSON format.',
      SummarizeOutputSchema,
      { context: 'test-summary', userId: 'test-user', maxTokens: 1000 }
    );
    
    console.log('✅ Structured response test passed');
    console.log('Summary:', structuredResponse.content.summary);
    console.log('Key Points:', structuredResponse.content.keyPoints);
    console.log('Next Actions:', structuredResponse.content.nextActions);
    console.log(`Tokens used: ${structuredResponse.usage.totalTokens}\n`);

    console.log('🎉 All Claude integration tests passed!');
    
  } catch (error) {
    console.error('❌ Claude integration test failed:', error);
    process.exit(1);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testClaudeIntegration();
}

export { testClaudeIntegration };
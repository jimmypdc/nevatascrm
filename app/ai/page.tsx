import { Metadata } from "next";
import { AIAssistantView } from "@/components/ai/ai-assistant-view";
import { CrmLayout } from "@/components/layout/crm-layout";

export const metadata: Metadata = {
  title: "AI Assistant - NevatasCRM",
  description: "AI-powered insights and automation for your CRM",
};

export default function AIPage() {
  return (
    <CrmLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Assistant</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Leverage artificial intelligence to boost your sales productivity.
          </p>
        </div>
        <AIAssistantView />
      </div>
    </CrmLayout>
  );
}
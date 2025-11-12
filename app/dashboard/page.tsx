import { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/overview";
import { CrmLayout } from "@/components/layout/crm-layout";

export const metadata: Metadata = {
  title: "Dashboard - NevatasCRM",
  description: "Your CRM dashboard overview",
};

export default function DashboardPage() {
  return (
    <CrmLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Welcome back! Here&apos;s what&apos;s happening with your sales pipeline.
          </p>
        </div>
        <DashboardOverview />
      </div>
    </CrmLayout>
  );
}
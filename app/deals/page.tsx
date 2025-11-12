import { Metadata } from "next";
import { DealsView } from "@/components/deals/deals-view";
import { CrmLayout } from "@/components/layout/crm-layout";

export const metadata: Metadata = {
  title: "Deals - NevatasCRM",
  description: "Manage your sales pipeline and deals",
};

export default function DealsPage() {
  return (
    <CrmLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Deals</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Track and manage your sales pipeline and opportunities.
          </p>
        </div>
        <DealsView />
      </div>
    </CrmLayout>
  );
}
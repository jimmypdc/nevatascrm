import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Deals - NevatasCRM",
  description: "Manage your sales pipeline and deals",
};

export default function DealsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Deals</h1>
          <p className="text-gray-600">Manage your sales pipeline and deals</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Deal pipeline interface coming soon...</p>
      </div>
    </div>
  );
}
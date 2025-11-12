import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Companies - NevatasCRM", 
  description: "Manage your company accounts",
};

export default function CompaniesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Companies</h1>
          <p className="text-gray-600">Manage your company accounts</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Company management interface coming soon...</p>
      </div>
    </div>
  );
}
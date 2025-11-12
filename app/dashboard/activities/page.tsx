import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Activities - NevatasCRM",
  description: "Track your activities, tasks, and communications",
};

export default function ActivitiesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Activities</h1>
          <p className="text-gray-600">Track your activities, tasks, and communications</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Activity tracking interface coming soon...</p>
      </div>
    </div>
  );
}
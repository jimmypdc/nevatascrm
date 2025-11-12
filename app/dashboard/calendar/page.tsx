import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Calendar - NevatasCRM",
  description: "View and manage your appointments and schedule",
};

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-600">View and manage your appointments and schedule</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Calendar interface coming soon...</p>
      </div>
    </div>
  );
}
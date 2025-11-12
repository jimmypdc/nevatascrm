import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings - NevatasCRM",
  description: "Manage your account and application settings",
};

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your account and application settings</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Settings interface coming soon...</p>
      </div>
    </div>
  );
}
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contacts - NevatasCRM",
  description: "Manage your contacts and leads",
};

export default function ContactsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contacts</h1>
          <p className="text-gray-600">Manage your contacts and leads</p>
        </div>
      </div>
      {/* Contact list will go here */}
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">Contact management interface coming soon...</p>
      </div>
    </div>
  );
}
import { Metadata } from "next";
import { ContactsView } from "@/components/contacts/contacts-view";
import { CrmLayout } from "@/components/layout/crm-layout";

export const metadata: Metadata = {
  title: "Contacts - NevatasCRM",
  description: "Manage your contacts and leads",
};

export default function ContactsPage() {
  return (
    <CrmLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Contacts</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Manage your contacts, leads, and customer relationships.
          </p>
        </div>
        <ContactsView />
      </div>
    </CrmLayout>
  );
}
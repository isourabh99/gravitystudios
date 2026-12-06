import React from "react";
import {
  getContactInquiries,
  getUpdateTemplates,
  getUpdateDeliveryLogs,
  getCommunicationSettings,
} from "@/lib/cms/store";
import InquiriesClient from "@/components/admin/InquiriesClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Inquiries & Leads | Studio Admin",
  description:
    "WhatsApp-style inquiry inbox, occasional update broadcasts, templates, and mail/WhatsApp setup.",
};

export default async function AdminInquiriesPage() {
  const [inquiries, templates, logs, settings] = await Promise.all([
    getContactInquiries(),
    getUpdateTemplates(),
    getUpdateDeliveryLogs(),
    getCommunicationSettings(),
  ]);

  return (
    <InquiriesClient
      initialInquiries={inquiries}
      initialTemplates={templates}
      initialLogs={logs}
      initialSettings={settings}
      accentColor="#ED3327"
    />
  );
}

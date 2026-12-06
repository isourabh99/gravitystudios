import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import nodemailer from "nodemailer";
import {
  getCommunicationSettings,
  saveUpdateDeliveryLog,
  updateContactInquiryStatus,
  getContactInquiries,
} from "@/lib/cms/store";
import { MessageChannel, UpdateDeliveryLog } from "@/lib/cms/types";

interface RecipientInput {
  email: string;
  phone?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  projectType?: string;
}

function interpolate(text: string, r: RecipientInput): string {
  const first = r.firstName || (r.name ? r.name.split(" ")[0] : "there");
  const last =
    r.lastName || (r.name ? r.name.split(" ").slice(1).join(" ") : "");
  const fullName = r.name || `${first} ${last}`.trim();
  return text
    .replace(/\{\{\s*firstName\s*\}\}/gi, first)
    .replace(/\{\{\s*lastName\s*\}\}/gi, last)
    .replace(/\{\{\s*name\s*\}\}/gi, fullName)
    .replace(/\{\{\s*company\s*\}\}/gi, r.company || "your team")
    .replace(/\{\{\s*projectType\s*\}\}/gi, r.projectType || "your project")
    .replace(/\{\{\s*email\s*\}\}/gi, r.email || "")
    .replace(/\{\{\s*phone\s*\}\}/gi, r.phone || "")
    .replace(/\{\{\s*studioName\s*\}\}/gi, "Gravity Studios");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const channel: MessageChannel =
      body.channel === "whatsapp" ? "whatsapp" : "email";
    const kind =
      body.kind === "occasional_update" ? "occasional_update" : "reply";
    const rawSubject = String(body.subject || "Update from Gravity Studios").trim();
    const rawBody = String(body.body || "").trim();
    const recipients: RecipientInput[] = Array.isArray(body.recipients)
      ? body.recipients
      : [];

    if (!rawBody) {
      return NextResponse.json(
        { success: false, error: "Message body is required." },
        { status: 400 }
      );
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { success: false, error: "Please select at least one recipient." },
        { status: 400 }
      );
    }

    const settings = await getCommunicationSettings();
    const logs: UpdateDeliveryLog[] = [];

    let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;
    let smtpError: string | null = null;

    if (channel === "email") {
      if (!settings.smtpHost || !settings.smtpUser || !settings.smtpPass) {
        smtpError =
          "SMTP Mail Setup is incomplete. Please configure SMTP in the Mail & WhatsApp Setup tab.";
      } else {
        transporter = nodemailer.createTransport({
          host: settings.smtpHost,
          port: Number(settings.smtpPort || 587),
          secure: Boolean(settings.smtpSecure),
          auth: {
            user: settings.smtpUser,
            pass: settings.smtpPass,
          },
        });
      }
    }

    const allInquiries = kind === "reply" ? await getContactInquiries() : [];

    for (const r of recipients) {
      const personalizedBody = interpolate(rawBody, r);
      const personalizedSubject = interpolate(rawSubject, r);
      const recipientName = r.name || r.firstName || r.email;

      if (channel === "email") {
        if (!r.email) {
          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: "",
              recipientPhone: r.phone || "",
              recipientName,
              channel: "email",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              subject: personalizedSubject,
              body: personalizedBody,
              status: "failed",
              error: "Recipient email address is missing.",
            })
          );
          continue;
        }

        if (!transporter || smtpError) {
          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: r.email,
              recipientPhone: r.phone || "",
              recipientName,
              channel: "email",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              subject: personalizedSubject,
              body: personalizedBody,
              status: "failed",
              error: smtpError || "SMTP transporter not initialized.",
            })
          );
          continue;
        }

        try {
          const fromAddr = settings.fromEmail || settings.smtpUser;
          await transporter.sendMail({
            from: `"${settings.fromName || "Gravity Studios"}" <${fromAddr}>`,
            to: r.email,
            subject: personalizedSubject,
            text: personalizedBody,
          });

          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: r.email,
              recipientPhone: r.phone || "",
              recipientName,
              channel: "email",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              subject: personalizedSubject,
              body: personalizedBody,
              status: "sent",
            })
          );

          if (kind === "reply") {
            const matching = allInquiries.filter(
              (inq) => inq.workEmail.toLowerCase() === r.email.toLowerCase()
            );
            await Promise.all(
              matching.map((inq) => updateContactInquiryStatus(inq.id, "replied"))
            );
          }
        } catch (err) {
          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: r.email,
              recipientPhone: r.phone || "",
              recipientName,
              channel: "email",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              subject: personalizedSubject,
              body: personalizedBody,
              status: "failed",
              error: (err as Error).message || "SMTP delivery failed.",
            })
          );
        }
      } else {
        // WhatsApp Cloud API delivery
        const digits = String(r.phone || "").replace(/[^0-9]/g, "");
        if (!digits) {
          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: r.email,
              recipientPhone: r.phone || "",
              recipientName,
              channel: "whatsapp",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              body: personalizedBody,
              status: "failed",
              error: "Recipient phone number is missing.",
            })
          );
          continue;
        }

        if (!settings.whatsappPhoneNumberId || !settings.whatsappAccessToken) {
          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: r.email,
              recipientPhone: r.phone || "",
              recipientName,
              channel: "whatsapp",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              body: personalizedBody,
              status: "failed",
              error:
                "WhatsApp Cloud API is not configured. Add Phone Number ID & Access Token in Mail & WhatsApp Setup.",
            })
          );
          continue;
        }

        try {
          const waRes = await fetch(
            `https://graph.facebook.com/v20.0/${settings.whatsappPhoneNumberId}/messages`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${settings.whatsappAccessToken}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                to: digits,
                type: "text",
                text: { body: personalizedBody },
              }),
            }
          );
          const waJson = await waRes.json().catch(() => ({}));
          if (!waRes.ok) {
            throw new Error(
              waJson?.error?.message || `WhatsApp API error (${waRes.status})`
            );
          }

          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: r.email,
              recipientPhone: r.phone || "",
              recipientName,
              channel: "whatsapp",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              body: personalizedBody,
              status: "sent",
            })
          );

          if (kind === "reply") {
            const matching = allInquiries.filter(
              (inq) => inq.workEmail.toLowerCase() === r.email.toLowerCase()
            );
            await Promise.all(
              matching.map((inq) => updateContactInquiryStatus(inq.id, "replied"))
            );
          }
        } catch (err) {
          logs.push(
            await saveUpdateDeliveryLog({
              recipientEmail: r.email,
              recipientPhone: r.phone || "",
              recipientName,
              channel: "whatsapp",
              kind,
              templateId: body.templateId,
              templateName: body.templateName,
              body: personalizedBody,
              status: "failed",
              error: (err as Error).message || "WhatsApp API request failed.",
            })
          );
        }
      }
    }

    const sentCount = logs.filter((l) => l.status === "sent").length;
    const failedCount = logs.filter((l) => l.status === "failed").length;

    revalidatePath("/admin/inquiries");

    return NextResponse.json({
      success: sentCount > 0,
      sentCount,
      failedCount,
      message:
        sentCount > 0 && failedCount === 0
          ? `Sent ${sentCount} ${channel.toUpperCase()} message(s) successfully.`
          : sentCount > 0
          ? `Sent ${sentCount}, Failed ${failedCount}. Check delivery logs for error details.`
          : logs[0]?.error || `Failed to send ${channel.toUpperCase()} message(s).`,
      data: logs,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || "Send failed." },
      { status: 500 }
    );
  }
}

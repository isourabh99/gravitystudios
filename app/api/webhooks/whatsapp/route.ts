import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getContactInquiries, saveContactInquiry } from "@/lib/cms/store";

const VERIFY_TOKEN =
  process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || "gravity-whatsapp-verify-2026";

/**
 * Meta WhatsApp Cloud API Webhook Verification
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === VERIFY_TOKEN && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/**
 * Meta WhatsApp Cloud API Incoming Message Receiver
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const entry = payload?.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const messages = change?.messages;
    const contacts = change?.contacts;

    if (Array.isArray(messages) && messages.length > 0) {
      const existing = await getContactInquiries();

      for (const msg of messages) {
        if (msg.type !== "text") continue;
        const fromPhone = String(msg.from || "").trim();
        const textBody = String(msg.text?.body || "").trim();
        const profileName = String(contacts?.[0]?.profile?.name || "WhatsApp Lead");
        const nameParts = profileName.split(" ");
        const firstName = nameParts[0] || "WhatsApp";
        const lastName = nameParts.slice(1).join(" ") || "User";

        // Match existing contact by phone number if present
        const matched = existing.find(
          (i) => i.phone && i.phone.replace(/[^0-9]/g, "").endsWith(fromPhone.slice(-10))
        );

        await saveContactInquiry({
          firstName: matched?.firstName || firstName,
          lastName: matched?.lastName || lastName,
          workEmail: matched?.workEmail || `${fromPhone}@whatsapp.lead`,
          company: matched?.company || "",
          phone: fromPhone,
          projectType: "WhatsApp Chat",
          howDidYouHear: "WhatsApp",
          message: textBody,
          updatesConsent: matched?.updatesConsent ?? true,
        });
      }

      revalidatePath("/admin/inquiries");
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

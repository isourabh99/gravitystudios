import { NextRequest, NextResponse } from "next/server";
import {
  getCommunicationSettings,
  saveCommunicationSettings,
} from "@/lib/cms/store";

export async function GET() {
  try {
    const settings = await getCommunicationSettings();
    return NextResponse.json({
      success: true,
      collection: "communication_settings",
      data: {
        ...settings,
        smtpPassConfigured: Boolean(settings.smtpPass),
        whatsappTokenConfigured: Boolean(settings.whatsappAccessToken),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await saveCommunicationSettings({
      smtpHost: body.smtpHost ?? "",
      smtpPort: Number(body.smtpPort || 587),
      smtpSecure: Boolean(body.smtpSecure),
      smtpUser: body.smtpUser ?? "",
      smtpPass: body.smtpPass ?? "",
      fromName: body.fromName ?? "Gravity Studios",
      fromEmail: body.fromEmail ?? "",
      whatsappPhoneNumberId: body.whatsappPhoneNumberId ?? "",
      whatsappAccessToken: body.whatsappAccessToken ?? "",
    });

    return NextResponse.json({
      success: true,
      collection: "communication_settings",
      message: "Mail & WhatsApp settings saved to MongoDB.",
      data: saved,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

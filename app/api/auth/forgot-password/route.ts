import { NextRequest, NextResponse } from "next/server";
import { createAndSendPasswordOtp } from "@/lib/auth/rbac";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body.identifier || body.username || body.email || "").trim();
    const result = await createAndSendPasswordOtp(identifier);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `OTP sent to ${result.maskedEmail}. Valid for 10 minutes.`,
      maskedEmail: result.maskedEmail,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || "Failed to send OTP." },
      { status: 500 }
    );
  }
}

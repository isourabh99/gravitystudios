import { NextRequest, NextResponse } from "next/server";
import { verifyOtpAndResetPassword } from "@/lib/auth/rbac";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body.identifier || body.username || body.email || "").trim();
    const otp = String(body.otp || "").trim();
    const newPassword = String(body.newPassword || "");

    const result = await verifyOtpAndResetPassword(identifier, otp, newPassword);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Password reset successfully! You can now sign in with your new passcode.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || "Failed to reset password." },
      { status: 500 }
    );
  }
}

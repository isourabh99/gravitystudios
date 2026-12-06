import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminPassword,
  createAdminSession,
} from "@/lib/auth/adminAuth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const password = body?.password;

    if (!password) {
      return NextResponse.json(
        { success: false, error: "Passcode is required." },
        { status: 400 }
      );
    }

    if (!(await verifyAdminPassword(password))) {
      return NextResponse.json(
        { success: false, authenticated: false, error: "Invalid master passcode." },
        { status: 401 }
      );
    }

    await createAdminSession();
    return NextResponse.json({
      success: true,
      authenticated: true,
      message: "Admin session authenticated.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/adminAuth";

export async function GET() {
  const authenticated = await verifyAdminSession();
  return NextResponse.json({
    success: true,
    authenticated,
  });
}

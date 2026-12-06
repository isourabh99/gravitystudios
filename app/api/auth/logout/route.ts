import { NextResponse } from "next/server";
import { destroyAdminSession } from "@/lib/auth/adminAuth";

export async function POST() {
  await destroyAdminSession();
  return NextResponse.json({
    success: true,
    authenticated: false,
    message: "Admin session terminated.",
  });
}

import { NextRequest, NextResponse } from "next/server";
import { updateAdminPasscode } from "@/lib/cms/store";

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const res = await updateAdminPasscode(
      body?.currentPassword || "",
      body?.newPassword || ""
    );
    return NextResponse.json(res, { status: res.success ? 200 : 400 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return PUT(req);
}

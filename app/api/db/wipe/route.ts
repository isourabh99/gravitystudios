import { NextResponse } from "next/server";
import { resetCMSStore } from "@/lib/cms/store";

export async function DELETE() {
  await resetCMSStore();
  return NextResponse.json({
    success: true,
    message: "All 10 collections in gravity_studio_localDB wiped clean (0 documents).",
  });
}

export async function POST() {
  return DELETE();
}

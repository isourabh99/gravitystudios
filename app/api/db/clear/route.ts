import { NextResponse } from "next/server";
import { resetCMSStore } from "@/lib/cms/store";

export async function GET() {
  return NextResponse.json({
    success: false,
    message: "Use POST or DELETE on /api/db/clear (from Postman or curl) to wipe all collections.",
  });
}

export async function POST() {
  try {
    await resetCMSStore();
    return NextResponse.json({
      success: true,
      message: "All MongoDB collections (projects, blogs, settings) and memory cache cleared successfully.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  return POST();
}

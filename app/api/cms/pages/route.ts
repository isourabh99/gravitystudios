import { NextResponse } from "next/server";
import { getCMSStore } from "@/lib/cms/store";

export async function GET() {
  try {
    const store = await getCMSStore();
    return NextResponse.json({
      success: true,
      pages: store.pages || {},
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getTrackingSettings, saveTrackingSettings } from "@/lib/cms/store";

export async function GET() {
  const data = await getTrackingSettings();
  return NextResponse.json({ success: true, collection: "tracking", data });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await saveTrackingSettings(body);
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, collection: "tracking", data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSEOSettings, saveSEOSettings } from "@/lib/cms/store";

export async function GET() {
  const data = await getSEOSettings();
  return NextResponse.json({ success: true, collection: "seo", data });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await saveSEOSettings(body);
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, collection: "seo", data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

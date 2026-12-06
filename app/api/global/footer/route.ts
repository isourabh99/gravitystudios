import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getFooterSettings, saveFooterSettings } from "@/lib/cms/store";

export async function GET() {
  const data = await getFooterSettings();
  return NextResponse.json({ success: true, collection: "footers", data });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await saveFooterSettings(body);
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, collection: "footers", data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

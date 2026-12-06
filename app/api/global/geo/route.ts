import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getGEOSettings, saveGEOSettings } from "@/lib/cms/store";

export async function GET() {
  const data = await getGEOSettings();
  return NextResponse.json({ success: true, collection: "geo", data });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await saveGEOSettings(body);
    revalidatePath("/", "layout");
    revalidatePath("/llms.txt");
    return NextResponse.json({ success: true, collection: "geo", data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

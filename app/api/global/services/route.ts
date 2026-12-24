import { NextRequest, NextResponse } from "next/server";
import { getServicesList, saveServiceItem, deleteServiceItem } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const services = await getServicesList();
    return NextResponse.json({ success: true, count: services.length, data: services });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.title || !String(body.title).trim()) {
      return NextResponse.json({ success: false, error: "Service title is required." }, { status: 400 });
    }
    const saved = await saveServiceItem(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing ?id parameter." }, { status: 400 });
    }
    await deleteServiceItem(id);
    return NextResponse.json({ success: true, message: "Service deleted." });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

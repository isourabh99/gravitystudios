import { NextRequest, NextResponse } from "next/server";
import { getClients, saveClient, deleteClient } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const clients = await getClients();
    return NextResponse.json({ success: true, count: clients.length, data: clients });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.name || !String(body.name).trim()) {
      return NextResponse.json({ success: false, error: "Client name is required." }, { status: 400 });
    }
    const saved = await saveClient(body);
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
    await deleteClient(id);
    return NextResponse.json({ success: true, message: "Client deleted." });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

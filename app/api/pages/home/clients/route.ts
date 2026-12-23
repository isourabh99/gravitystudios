import { NextRequest, NextResponse } from "next/server";
import { handlePageSectionPut } from "@/lib/cms/sectionApiHelper";
import { getPageSection, getClients, enrichTestimonialsWithClients } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [section, clientsList] = await Promise.all([
      getPageSection("home", "clients"),
      getClients().catch(() => []),
    ]);
    const rawClients = Array.isArray((section as any)?.clients) ? (section as any).clients : [];
    const enriched = enrichTestimonialsWithClients(rawClients, clientsList);
    return NextResponse.json({
      success: true,
      page: "home",
      section: "clients",
      data: section ? { ...section, clients: enriched } : section,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return handlePageSectionPut(req, "home", "clients");
}

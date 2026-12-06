import { NextRequest } from "next/server";
import { handlePageSectionGet, handlePageSectionPut } from "@/lib/cms/sectionApiHelper";

export async function GET() {
  return handlePageSectionGet("studio", "studio-hero");
}

export async function PUT(req: NextRequest) {
  return handlePageSectionPut(req, "studio", "studio-hero");
}

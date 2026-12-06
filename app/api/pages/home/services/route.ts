import { NextRequest } from "next/server";
import { handlePageSectionGet, handlePageSectionPut } from "@/lib/cms/sectionApiHelper";

export async function GET() {
  return handlePageSectionGet("home", "services");
}

export async function PUT(req: NextRequest) {
  return handlePageSectionPut(req, "home", "services");
}

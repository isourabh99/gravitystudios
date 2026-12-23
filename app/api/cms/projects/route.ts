import { NextRequest, NextResponse } from "next/server";
import { getProjects, getProjectsSummary, getProjectBySlug } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (slug) {
      const project = await getProjectBySlug(slug);
      return NextResponse.json({
        success: Boolean(project),
        project: project || null,
      });
    }
    const isSummary = req.nextUrl.searchParams.get("summary") === "1";
    const projects = isSummary ? await getProjectsSummary() : await getProjects();
    return NextResponse.json({
      success: true,
      projects,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}


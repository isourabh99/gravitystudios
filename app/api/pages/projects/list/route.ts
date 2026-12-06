import { NextRequest, NextResponse } from "next/server";
import { getProjects, saveProject, deleteProject } from "@/lib/cms/store";

export async function GET() {
  try {
    const projects = await getProjects();
    return NextResponse.json({
      success: true,
      page: "projects",
      section: "list",
      count: projects.length,
      data: projects,
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.slug) {
      return NextResponse.json({ success: false, error: "Project slug is required." }, { status: 400 });
    }
    const saved = await saveProject(body);
    return NextResponse.json({ success: true, page: "projects", section: "list", data: saved });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}

export async function DELETE(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ success: false, error: "Query param ?slug=... is required." }, { status: 400 });
    }
    await deleteProject(slug);
    return NextResponse.json({ success: true, page: "projects", section: "list", deletedSlug: slug });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

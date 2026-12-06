import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getProjects, saveProject, deleteProject } from "@/lib/cms/store";

export async function GET() {
  const data = await getProjects();
  return NextResponse.json({
    success: true,
    collection: "projects",
    count: data.length,
    data,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.slug) {
      return NextResponse.json({ success: false, error: "slug is required" }, { status: 400 });
    }
    const saved = await saveProject(body);
    revalidatePath("/projects");
    revalidatePath("/");
    return NextResponse.json({ success: true, collection: "projects", data: saved });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}

export async function DELETE(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ success: false, error: "Query param ?slug=... required" }, { status: 400 });
  }
  await deleteProject(slug);
  revalidatePath("/projects");
  revalidatePath("/");
  return NextResponse.json({ success: true, collection: "projects", deletedSlug: slug });
}

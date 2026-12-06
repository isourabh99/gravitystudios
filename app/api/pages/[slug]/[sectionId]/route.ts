import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getPageSection, savePageSection } from "@/lib/cms/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string; sectionId: string }> }
) {
  const { slug, sectionId } = await context.params;
  const data = await getPageSection(slug, sectionId);
  return NextResponse.json({
    success: true,
    collection: "pages",
    slug,
    sectionId,
    data,
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ slug: string; sectionId: string }> }
) {
  try {
    const { slug, sectionId } = await context.params;
    const body = await req.json();
    const updated = await savePageSection(slug, sectionId, body);
    revalidatePath("/", "layout");
    revalidatePath(slug === "home" ? "/" : `/${slug}`);
    return NextResponse.json({
      success: true,
      collection: "pages",
      slug,
      sectionId,
      data: updated,
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

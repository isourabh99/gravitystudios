import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getPagesConfig, savePagesConfig } from "@/lib/cms/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const pages = await getPagesConfig();
  return NextResponse.json({
    success: true,
    collection: "pages",
    slug,
    data: pages[slug] || null,
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const updated = await savePagesConfig({ [slug]: { ...body, slug } });
    revalidatePath("/", "layout");
    revalidatePath(slug === "home" ? "/" : `/${slug}`);
    return NextResponse.json({
      success: true,
      collection: "pages",
      slug,
      data: updated[slug],
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

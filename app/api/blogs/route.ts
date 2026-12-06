import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getBlogPosts, saveBlogPost, deleteBlogPost } from "@/lib/cms/store";

export async function GET() {
  const data = await getBlogPosts();
  return NextResponse.json({
    success: true,
    collection: "blogs",
    count: data.length,
    data,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.slug || !body.title) {
      return NextResponse.json(
        { success: false, error: "slug and title are required" },
        { status: 400 }
      );
    }
    const saved = await saveBlogPost(body);
    revalidatePath("/blogs");
    revalidatePath("/news");
    revalidatePath("/");
    return NextResponse.json({ success: true, collection: "blogs", data: saved });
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
  await deleteBlogPost(slug);
  revalidatePath("/blogs");
  revalidatePath("/news");
  revalidatePath("/");
  return NextResponse.json({ success: true, collection: "blogs", deletedSlug: slug });
}

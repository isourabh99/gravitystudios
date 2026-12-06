import { NextRequest, NextResponse } from "next/server";
import { getBlogPosts, saveBlogPost, deleteBlogPost } from "@/lib/cms/store";

export async function GET() {
  try {
    const blogs = await getBlogPosts();
    return NextResponse.json({
      success: true,
      page: "blogs",
      section: "list",
      count: blogs.length,
      data: blogs,
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.slug || !body.title) {
      return NextResponse.json(
        { success: false, error: "Blog slug and title are required." },
        { status: 400 }
      );
    }
    const saved = await saveBlogPost(body);
    return NextResponse.json({ success: true, page: "blogs", section: "list", data: saved });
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
    await deleteBlogPost(slug);
    return NextResponse.json({ success: true, page: "blogs", section: "list", deletedSlug: slug });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getBlogPosts, getBlogPostBySlug, saveBlogPost, deleteBlogPost } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (slug) {
      const blog = await getBlogPostBySlug(slug);
      return NextResponse.json({ success: Boolean(blog), data: blog });
    }
    const blogs = await getBlogPosts();
    return NextResponse.json({ success: true, count: blogs.length, data: blogs });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.slug || !body?.title) {
      return NextResponse.json(
        { success: false, error: "Blog slug and title are required." },
        { status: 400 }
      );
    }
    const saved = await saveBlogPost(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ success: false, error: "Missing ?slug parameter." }, { status: 400 });
    }
    await deleteBlogPost(slug);
    return NextResponse.json({ success: true, message: "Blog post deleted." });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

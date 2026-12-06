import { NextResponse } from "next/server";
import { getBlogPosts } from "@/lib/cms/store";

export async function GET() {
  try {
    const blogs = await getBlogPosts();
    return NextResponse.json({
      success: true,
      count: blogs.length,
      blogs,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

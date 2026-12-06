import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getNavbarThemes, getActiveNavbarTheme, saveNavbarTheme } from "@/lib/cms/store";

export async function GET() {
  const [themes, active] = await Promise.all([getNavbarThemes(), getActiveNavbarTheme()]);
  return NextResponse.json({
    success: true,
    collection: "navbars",
    count: themes.length,
    activeTheme: active,
    data: themes,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = body.id || `navbar-${Date.now()}`;
    const saved = await saveNavbarTheme({ ...body, id });
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, collection: "navbars", data: saved });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

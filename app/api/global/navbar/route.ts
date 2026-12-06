import { NextRequest, NextResponse } from "next/server";
import {
  getNavbarThemes,
  getActiveNavbarTheme,
  saveNavbarTheme,
} from "@/lib/cms/store";

export async function GET() {
  try {
    const [themes, active] = await Promise.all([
      getNavbarThemes(),
      getActiveNavbarTheme(),
    ]);
    return NextResponse.json({
      success: true,
      scope: "global",
      section: "navbar",
      activeTheme: active,
      themes,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = body.id || `navbar-${Date.now()}`;
    const saved = await saveNavbarTheme({ ...body, id });
    return NextResponse.json({
      success: true,
      scope: "global",
      section: "navbar",
      data: saved,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}

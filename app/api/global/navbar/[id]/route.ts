import { NextRequest, NextResponse } from "next/server";
import {
  getNavbarThemeById,
  saveNavbarTheme,
  activateNavbarTheme,
  deleteNavbarTheme,
} from "@/lib/cms/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const theme = await getNavbarThemeById(id);
    if (!theme) {
      return NextResponse.json({ success: false, error: "Navbar theme not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, scope: "global", section: "navbar", data: theme });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    if (body.activateOnly) {
      const activated = await activateNavbarTheme(id);
      return NextResponse.json({ success: true, data: activated });
    }
    const updated = await saveNavbarTheme({ ...body, id });
    return NextResponse.json({ success: true, scope: "global", section: "navbar", data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await deleteNavbarTheme(id);
    return NextResponse.json({ success: true, deletedId: id });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

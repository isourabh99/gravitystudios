import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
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
  const { id } = await context.params;
  const data = await getNavbarThemeById(id);
  if (!data) {
    return NextResponse.json({ success: false, error: "Navbar theme not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, collection: "navbars", data });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = body.activateOnly
      ? await activateNavbarTheme(id)
      : await saveNavbarTheme({ ...body, id });
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, collection: "navbars", data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await deleteNavbarTheme(id);
  revalidatePath("/", "layout");
  return NextResponse.json({ success: true, collection: "navbars", deletedId: id });
}

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminRoles, saveAdminRole, deleteAdminRole } from "@/lib/auth/rbac";
import { AdminPermissionKey } from "@/lib/cms/types";

export async function GET() {
  try {
    const roles = await getAdminRoles();
    return NextResponse.json({
      success: true,
      collection: "admin_roles",
      count: roles.length,
      data: roles,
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
    const name = String(body.name || "").trim();
    const permissions: AdminPermissionKey[] = Array.isArray(body.permissions)
      ? body.permissions
      : [];

    if (!name) {
      return NextResponse.json(
        { success: false, error: "Role name is required." },
        { status: 400 }
      );
    }

    const saved = await saveAdminRole({
      id: body.id ? String(body.id) : undefined,
      name,
      description: body.description ? String(body.description) : "",
      permissions,
    });

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/roles");
    revalidatePath("/admin/profile");

    return NextResponse.json({
      success: true,
      collection: "admin_roles",
      message: `Role "${saved.name}" saved successfully.`,
      data: saved,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Role id is required." },
        { status: 400 }
      );
    }

    const res = await deleteAdminRole(id);
    if (!res.success) {
      return NextResponse.json(
        { success: false, error: res.error },
        { status: 400 }
      );
    }

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/roles");
    revalidatePath("/admin/profile");

    return NextResponse.json({
      success: true,
      collection: "admin_roles",
      message: "Role deleted successfully.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

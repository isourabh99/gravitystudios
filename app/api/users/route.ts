import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getAdminUsers,
  createAdminUser,
  updateAdminUserRecord,
  deleteAdminUserRecord,
} from "@/lib/auth/rbac";

export async function GET() {
  try {
    const users = await getAdminUsers();
    return NextResponse.json({
      success: true,
      collection: "admin_users",
      count: users.length,
      data: users,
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
    const res = await createAdminUser({
      username: String(body.username || ""),
      fullName: String(body.fullName || ""),
      email: String(body.email || ""),
      password: String(body.password || ""),
      roleId: String(body.roleId || "role-sales"),
    });

    if (!res.success) {
      return NextResponse.json(
        { success: false, error: res.error },
        { status: 400 }
      );
    }

    revalidatePath("/admin/roles");
    return NextResponse.json(
      {
        success: true,
        collection: "admin_users",
        message: `User "${res.data?.username}" created successfully.`,
        data: res.data,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "User id is required." },
        { status: 400 }
      );
    }

    const res = await updateAdminUserRecord(id, {
      roleId: body.roleId,
      isBlocked: body.isBlocked,
      fullName: body.fullName,
      email: body.email,
      password: body.password,
    });

    if (!res.success) {
      return NextResponse.json(
        { success: false, error: res.error },
        { status: 400 }
      );
    }

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/roles");

    return NextResponse.json({
      success: true,
      collection: "admin_users",
      message:
        body.isBlocked !== undefined
          ? body.isBlocked
            ? `User "${res.data?.username}" has been blocked.`
            : `User "${res.data?.username}" has been unblocked.`
          : `User "${res.data?.username}" updated successfully.`,
      data: res.data,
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
        { success: false, error: "User id is required." },
        { status: 400 }
      );
    }

    const res = await deleteAdminUserRecord(id);
    if (!res.success) {
      return NextResponse.json(
        { success: false, error: res.error },
        { status: 400 }
      );
    }

    revalidatePath("/admin/roles");
    return NextResponse.json({
      success: true,
      collection: "admin_users",
      message: "User deleted successfully.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

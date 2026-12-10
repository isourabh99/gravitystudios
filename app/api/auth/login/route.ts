import { NextRequest, NextResponse } from "next/server";
import { createAdminSession } from "@/lib/auth/adminAuth";
import { verifyUserCredentials } from "@/lib/auth/rbac";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
      return NextResponse.json(
        { success: false, authenticated: false, error: "Username and password are required." },
        { status: 400 }
      );
    }

    const check = await verifyUserCredentials(username, password);
    if (!check.ok || !check.user || !check.role) {
      const isBlocked = check.error?.toLowerCase().includes("blocked");
      return NextResponse.json(
        { success: false, authenticated: false, error: check.error || "Invalid credentials." },
        { status: isBlocked ? 403 : 401 }
      );
    }

    await createAdminSession({
      userId: check.user.id,
      username: check.user.username,
      roleId: check.role.id,
    });

    return NextResponse.json({
      success: true,
      authenticated: true,
      user: {
        id: check.user.id,
        username: check.user.username,
        fullName: check.user.fullName,
        email: check.user.email,
        roleId: check.role.id,
        roleName: check.role.name,
        permissions: check.role.permissions,
      },
      message: "Admin session authenticated.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

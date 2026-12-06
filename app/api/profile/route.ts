import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminProfile, saveAdminProfile } from "@/lib/cms/store";

export async function GET() {
  const profile = await getAdminProfile();
  return NextResponse.json({
    success: true,
    collection: "profiles",
    data: profile,
  });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await saveAdminProfile({
      username: body.username,
      fullName: body.fullName,
      email: body.email,
      role: body.role,
      bio: body.bio,
      avatarUrl: body.avatarUrl,
    });
    revalidatePath("/admin", "layout");
    return NextResponse.json({
      success: true,
      collection: "profiles",
      data: updated,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

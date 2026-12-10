import { NextRequest, NextResponse } from "next/server";
import { initEmptyCollections } from "@/lib/db/mongodb";
import { seedCMSDatabase } from "@/lib/cms/store";
import { getAdminRoles, getAdminUsers } from "@/lib/auth/rbac";

export async function POST(req: NextRequest) {
  let overwrite = false;
  try {
    const body = await req.json();
    overwrite = Boolean(body?.overwrite);
  } catch {
    // Optional JSON body
  }

  const initRes = await initEmptyCollections();
  if (!initRes.success) {
    return NextResponse.json(initRes, { status: 500 });
  }

  const seedRes = await seedCMSDatabase({ overwrite });
  await Promise.all([getAdminRoles(), getAdminUsers()]);

  return NextResponse.json(
    {
      ...initRes,
      ...seedRes,
    },
    { status: seedRes.success ? 200 : 500 }
  );
}

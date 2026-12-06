import { NextResponse } from "next/server";
import { initEmptyCollections } from "@/lib/db/mongodb";

export async function POST() {
  const result = await initEmptyCollections();
  return NextResponse.json(result, { status: result.success ? 200 : 500 });
}

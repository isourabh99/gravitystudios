import { NextResponse } from "next/server";
import { testMongoConnection, CMS_COLLECTIONS } from "@/lib/db/mongodb";

export async function GET() {
  const result = await testMongoConnection();
  return NextResponse.json({
    ...result,
    expectedCollections: CMS_COLLECTIONS,
  });
}

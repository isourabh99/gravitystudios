import { NextResponse } from "next/server";
import { getSEOSettings, getGEOSettings } from "@/lib/cms/store";

export async function GET() {
  try {
    const [seo, geo] = await Promise.all([
      getSEOSettings(),
      getGEOSettings(),
    ]);

    return NextResponse.json({
      success: true,
      seo,
      geo,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

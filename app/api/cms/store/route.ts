import { NextResponse } from "next/server";
import { getCMSStore } from "@/lib/cms/store";

export async function GET() {
  try {
    const store = await getCMSStore();
    // Sanitize sensitive tracking/database strings if needed, keeping status visible
    return NextResponse.json({
      success: true,
      database: store.database,
      seoPagesCount: Object.keys(store.seo || {}).length,
      pagesCount: Object.keys(store.pages || {}).length,
      projectsCount: store.projects?.length || 0,
      blogsCount: store.blogs?.length || 0,
      geo: store.geo,
      tracking: {
        vercelAnalyticsEnabled: store.tracking?.vercelAnalyticsEnabled ?? false,
        ga4Configured: Boolean(store.tracking?.googleAnalyticsId),
        metaPixelConfigured: Boolean(store.tracking?.metaPixelId),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

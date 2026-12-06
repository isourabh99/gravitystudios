import { NextRequest, NextResponse } from "next/server";
import { getPageSection, savePageSection } from "@/lib/cms/store";

export async function handlePageSectionGet(pageSlug: string, sectionId: string) {
  try {
    const section = await getPageSection(pageSlug, sectionId);
    return NextResponse.json({
      success: true,
      page: pageSlug,
      section: sectionId,
      data: section,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function handlePageSectionPut(
  req: NextRequest,
  pageSlug: string,
  sectionId: string
) {
  try {
    const body = await req.json();
    const updated = await savePageSection(pageSlug, sectionId, body);
    return NextResponse.json({
      success: true,
      page: pageSlug,
      section: sectionId,
      data: updated,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

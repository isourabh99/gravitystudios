import { NextRequest, NextResponse } from "next/server";
import { getUpdateDeliveryLogs } from "@/lib/cms/store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email") || undefined;
    const logs = await getUpdateDeliveryLogs(email);

    return NextResponse.json({
      success: true,
      collection: "update_logs",
      count: logs.length,
      sentCount: logs.filter((l) => l.status === "sent").length,
      failedCount: logs.filter((l) => l.status === "failed").length,
      data: logs,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import {
  getUpdateTemplates,
  saveUpdateTemplate,
  deleteUpdateTemplate,
} from "@/lib/cms/store";

export async function GET() {
  try {
    const templates = await getUpdateTemplates();
    return NextResponse.json({
      success: true,
      collection: "inquiry_templates",
      count: templates.length,
      data: templates,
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
    const name = String(body.name || "").trim();
    const messageBody = String(body.body || "").trim();

    if (!name || !messageBody) {
      return NextResponse.json(
        { success: false, error: "Template name and message body are required." },
        { status: 400 }
      );
    }

    const saved = await saveUpdateTemplate({
      id: body.id ? String(body.id) : undefined,
      name,
      channel: body.channel || "both",
      subject: body.subject ? String(body.subject) : "",
      body: messageBody,
    });

    return NextResponse.json({
      success: true,
      collection: "inquiry_templates",
      message: `Template "${saved.name}" saved successfully.`,
      data: saved,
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
        { success: false, error: "Template id is required." },
        { status: 400 }
      );
    }
    await deleteUpdateTemplate(id);
    return NextResponse.json({
      success: true,
      collection: "inquiry_templates",
      message: "Template deleted successfully.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

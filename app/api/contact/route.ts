import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { saveContactInquiry } from "@/lib/cms/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const workEmail = String(body.workEmail || "").trim();

    if (!firstName || !lastName || !workEmail) {
      return NextResponse.json(
        {
          success: false,
          error: "First name, last name, and work email are required.",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(workEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid work email address." },
        { status: 400 }
      );
    }

    const inquiry = await saveContactInquiry({
      firstName,
      lastName,
      workEmail,
      company: body.company ? String(body.company) : "",
      phone: body.phone ? String(body.phone) : "",
      projectType: body.projectType ? String(body.projectType) : "Website redesign",
      howDidYouHear: body.howDidYouHear ? String(body.howDidYouHear) : "",
      message: body.message ? String(body.message) : "",
      updatesConsent: Boolean(body.updatesConsent),
    });

    revalidatePath("/admin/inquiries");

    return NextResponse.json(
      {
        success: true,
        collection: "inquiries",
        message: "Thank you! Your inquiry has been received.",
        data: inquiry,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || "Failed to submit inquiry." },
      { status: 500 }
    );
  }
}

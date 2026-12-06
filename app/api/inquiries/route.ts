import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getContactInquiries,
  updateContactInquiryStatus,
  deleteContactInquiry,
  markThreadInquiriesRead,
  markThreadInquiriesUnread,
  markThreadNotReplied,
  deleteThreadInquiries,
} from "@/lib/cms/store";
import { InquiryStatus } from "@/lib/cms/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status") || undefined;
    const subscribedOnly = searchParams.get("updatesConsent") === "true";
    const search = searchParams.get("search") || undefined;
    const dateFrom = searchParams.get("dateFrom") || undefined;
    const dateTo = searchParams.get("dateTo") || undefined;
    const sort = searchParams.get("sort") || "newest";

    const [inquiries, allInquiries] = await Promise.all([
      getContactInquiries({
        search,
        status: statusFilter,
        updatesConsent: subscribedOnly,
        dateFrom,
        dateTo,
        sort,
      }),
      getContactInquiries(),
    ]);

    const counts = {
      all: allInquiries.length,
      new: allInquiries.filter((i) => i.status === "new").length,
      read: allInquiries.filter((i) => i.status === "read").length,
      replied: allInquiries.filter((i) => i.status === "replied").length,
      subscribed: allInquiries.filter((i) => i.updatesConsent).length,
    };

    return NextResponse.json({
      success: true,
      collection: "inquiries",
      count: inquiries.length,
      counts,
      data: inquiries,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === "markThreadRead" && body.workEmail) {
      await markThreadInquiriesRead(String(body.workEmail));
      revalidatePath("/admin/inquiries");
      return NextResponse.json({
        success: true,
        collection: "inquiries",
        message: "Conversation marked as read.",
      });
    }

    if (body.action === "markThreadUnread" && body.workEmail) {
      await markThreadInquiriesUnread(String(body.workEmail));
      revalidatePath("/admin/inquiries");
      return NextResponse.json({
        success: true,
        collection: "inquiries",
        message: "Conversation marked as unread.",
      });
    }

    if (body.action === "markThreadNotReplied" && body.workEmail) {
      await markThreadNotReplied(String(body.workEmail));
      revalidatePath("/admin/inquiries");
      return NextResponse.json({
        success: true,
        collection: "inquiries",
        message: "Conversation marked as not replied.",
      });
    }

    const id = String(body.id || "").trim();
    const status = body.status as InquiryStatus;

    if (!id || !["new", "read", "replied"].includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: "Valid inquiry id and status (new, read, replied) are required.",
        },
        { status: 400 }
      );
    }

    const updated = await updateContactInquiryStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Inquiry not found." },
        { status: 404 }
      );
    }

    revalidatePath("/admin/inquiries");
    return NextResponse.json({
      success: true,
      collection: "inquiries",
      message: `Inquiry status updated to ${status.toUpperCase()}.`,
      data: updated,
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
    const email = searchParams.get("email");
    const id = searchParams.get("id") || (await req.json().catch(() => ({}))).id;

    if (email) {
      await deleteThreadInquiries(email);
      revalidatePath("/admin/inquiries");
      return NextResponse.json({
        success: true,
        collection: "inquiries",
        message: "Conversation thread deleted successfully.",
      });
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Inquiry id or email is required." },
        { status: 400 }
      );
    }

    await deleteContactInquiry(String(id));
    revalidatePath("/admin/inquiries");

    return NextResponse.json({
      success: true,
      collection: "inquiries",
      message: "Inquiry deleted successfully.",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

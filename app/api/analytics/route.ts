import { NextResponse } from "next/server";
import {
  getProjectsSummary,
  getClients,
  getServicesList,
  getIndustriesList,
  getBlogPosts,
  getContactInquiries,
} from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [projects, clients, services, industries, blogs, inquiries] = await Promise.all([
      getProjectsSummary().catch(() => []),
      getClients().catch(() => []),
      getServicesList().catch(() => []),
      getIndustriesList().catch(() => []),
      getBlogPosts().catch(() => []),
      getContactInquiries().catch(() => []),
    ]);

    const unreadInquiries = inquiries.filter((i) => i.status === "new").length;

    return NextResponse.json({
      success: true,
      data: {
        projectsCount: projects.length,
        clientsCount: clients.length,
        servicesCount: services.length,
        industriesCount: industries.length,
        blogsCount: blogs.length,
        inquiriesCount: inquiries.length,
        unreadInquiriesCount: unreadInquiries,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

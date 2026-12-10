import { AdminPermissionKey } from "@/lib/cms/types";

export const ALL_PERMISSIONS: {
  key: AdminPermissionKey;
  label: string;
  description: string;
  route: string;
}[] = [
  {
    key: "analytics",
    label: "Analytics & Overview",
    description: "Dashboard traffic & KPIs (/admin)",
    route: "/admin",
  },
  {
    key: "inquiries",
    label: "Contact Inquiries & Chats",
    description: "Leads, WhatsApp/Email chats & updates (/admin/inquiries)",
    route: "/admin/inquiries",
  },
  {
    key: "navbar",
    label: "Global: Navbar",
    description: "Navbar themes & MenuBox (/admin/global/navbar)",
    route: "/admin/global/navbar",
  },
  {
    key: "footer",
    label: "Global: Footer",
    description: "Footer settings (/admin/global/footer)",
    route: "/admin/global/footer",
  },
  {
    key: "seo",
    label: "Global: SEO & GEO",
    description: "Meta tags & AI schemas (/admin/seo)",
    route: "/admin/seo",
  },
  {
    key: "integrations",
    label: "Global: Tracking & Pixels",
    description: "GA4, Meta Pixel & scripts (/admin/integrations)",
    route: "/admin/integrations",
  },
  {
    key: "communications",
    label: "Global: Mail & WhatsApp",
    description: "SMTP mail & WhatsApp Cloud API (/admin/global/communications)",
    route: "/admin/global/communications",
  },
  {
    key: "database",
    label: "Global: MongoDB Atlas",
    description: "Database config & init (/admin/database)",
    route: "/admin/database",
  },
  {
    key: "pages",
    label: "Website Pages",
    description: "Home, Services, Studio, Industries, Contact (/admin/pages)",
    route: "/admin/pages/home",
  },
  {
    key: "projects",
    label: "Projects CMS",
    description: "Case studies CRUD (/admin/projects)",
    route: "/admin/projects",
  },
  {
    key: "blogs",
    label: "Blogs & News CMS",
    description: "Articles & dispatches (/admin/blogs)",
    route: "/admin/blogs",
  },
  {
    key: "roles",
    label: "Roles & Users Management",
    description: "Create users, manage roles & block access (/admin/roles)",
    route: "/admin/roles",
  },
  {
    key: "profile",
    label: "Profile & Security",
    description: "Own profile & passcode (/admin/profile)",
    route: "/admin/profile",
  },
];

export function getRequiredPermissionForPath(
  pathname: string
): AdminPermissionKey | null {
  if (pathname === "/admin") return "analytics";
  if (pathname.startsWith("/admin/inquiries")) return "inquiries";
  if (pathname.startsWith("/admin/global/navbar")) return "navbar";
  if (pathname.startsWith("/admin/global/footer")) return "footer";
  if (pathname.startsWith("/admin/seo")) return "seo";
  if (pathname.startsWith("/admin/integrations")) return "integrations";
  if (pathname.startsWith("/admin/global/communications")) return "communications";
  if (pathname.startsWith("/admin/database")) return "database";
  if (pathname.startsWith("/admin/pages")) return "pages";
  if (pathname.startsWith("/admin/projects")) return "projects";
  if (pathname.startsWith("/admin/blogs")) return "blogs";
  if (pathname.startsWith("/admin/roles")) return "roles";
  if (pathname.startsWith("/admin/profile")) return "profile";
  return null;
}

export function getFirstAllowedRoute(permissions: AdminPermissionKey[]): string {
  const match = ALL_PERMISSIONS.find((p) => permissions.includes(p.key));
  return match?.route || "/admin/profile";
}

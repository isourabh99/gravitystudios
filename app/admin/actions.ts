"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
  createAdminSession,
  destroyAdminSession,
  getSessionPayload,
} from "@/lib/auth/adminAuth";
import {
  verifyUserCredentials,
  getFirstAllowedRoute,
  updateAdminUserRecord,
} from "@/lib/auth/rbac";
import {
  saveSEOSettings,
  saveGEOSettings,
  saveTrackingSettings,
  saveProject,
  deleteProject,
  reorderProjects,
  saveBlogPost,
  deleteBlogPost,
  reorderBlogPosts,
  saveDatabaseConfig,
  saveCMSStore,
  resetCMSStore,
  saveNavbarSettings,
  saveFooterSettings,
  saveNavbarTheme,
  activateNavbarTheme,
  toggleNavbarActive,
  setDefaultNavbarTheme,
  deleteNavbarTheme,
  getNavbarThemeById,
  saveAdminProfile,
  updateAdminPasscode,
  updateContactInquiryStatus,
  deleteContactInquiry,
} from "@/lib/cms/store";
import {
  PageMetaConfig,
  PageContentConfig,
  GEOSettings,
  TrackingSettings,
  ProjectItem,
  BlogPostItem,
  DatabaseConfig,
  NavbarSettings,
  NavbarThemeItem,
  FooterSettings,
  AdminProfile,
  ContactInquiry,
  InquiryStatus,
} from "@/lib/cms/types";

export interface ActionResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

/**
 * Admin Login Server Action
 */
export async function loginAction(
  prevState: unknown,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");
  const returnUrl = String(formData.get("returnUrl") || "/admin");

  if (!username || !password) {
    return {
      success: false,
      error: "Please enter both username and master passcode.",
    };
  }

  const check = await verifyUserCredentials(username, password);
  if (!check.ok || !check.user || !check.role) {
    return {
      success: false,
      error: check.error || "Invalid credentials. Access denied.",
    };
  }

  await createAdminSession({
    userId: check.user.id,
    username: check.user.username,
    roleId: check.role.id,
  });

  const target =
    returnUrl === "/admin" && !check.role.permissions.includes("analytics")
      ? getFirstAllowedRoute(check.role.permissions)
      : returnUrl;

  redirect(target);
}

/**
 * Admin Logout Server Action
 */
export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

/**
 * Persist Admin UI Dark/Light Preference on Admin Profile
 */
export async function updateAdminThemeAction(
  adminTheme: "dark" | "light"
): Promise<ActionResponse<AdminProfile>> {
  try {
    const cookieStore = await cookies();
    cookieStore.set("gravity_admin_theme", adminTheme, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    const updated = await saveAdminProfile({ adminTheme });
    return { success: true, data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save SEO Page-by-Page Config
 */
export async function updateSEOAction(
  seoData: Record<string, PageMetaConfig>
): Promise<ActionResponse<Record<string, PageMetaConfig>>> {
  try {
    const updated = await saveSEOSettings(seoData);
    revalidatePath("/", "layout");
    revalidatePath("/projects");
    revalidatePath("/services");
    revalidatePath("/contact");
    revalidatePath("/admin/seo");
    return { success: true, message: "SEO metadata saved and indexed.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save GEO (Generative Engine Optimization) Settings
 */
export async function updateGEOAction(
  geoData: Partial<GEOSettings>
): Promise<ActionResponse<GEOSettings>> {
  try {
    const updated = await saveGEOSettings(geoData);
    revalidatePath("/", "layout");
    revalidatePath("/llms.txt");
    revalidatePath("/admin/seo");
    return { success: true, message: "GEO AI Knowledge graph updated successfully.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save Tracking & Analytics Integrations
 */
export async function updateTrackingAction(
  trackingData: Partial<TrackingSettings>
): Promise<ActionResponse<TrackingSettings>> {
  try {
    const updated = await saveTrackingSettings(trackingData);
    revalidatePath("/", "layout");
    revalidatePath("/admin/integrations");
    return { success: true, message: "Tracking hub & pixels configured successfully.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save / Create Project
 */
export async function saveProjectAction(
  projectData: Partial<ProjectItem> & { slug: string }
): Promise<ActionResponse<ProjectItem>> {
  try {
    const saved = await saveProject(projectData);
    revalidatePath("/", "layout");
    revalidatePath("/projects");
    revalidatePath(`/projects/${projectData.slug}`);
    revalidatePath("/admin/projects");
    revalidatePath("/sitemap.xml");
    return { success: true, message: `Project "${saved.title}" saved successfully.`, data: saved };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Delete Project
 */
export async function deleteProjectAction(slug: string): Promise<ActionResponse<void>> {
  try {
    const ok = await deleteProject(slug);
    if (!ok) return { success: false, error: "Project not found or already deleted." };
    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    revalidatePath("/sitemap.xml");
    return { success: true, message: "Project deleted from portfolio catalog." };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Reorder Projects
 */
export async function reorderProjectsAction(
  orderedSlugs: string[]
): Promise<ActionResponse<ProjectItem[]>> {
  try {
    const updated = await reorderProjects(orderedSlugs);
    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    return { success: true, message: "Project display order updated.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save Page Content Configurations
 */
export async function updatePagesAction(
  pages: Record<string, PageContentConfig>
): Promise<ActionResponse<Record<string, PageContentConfig>>> {
  try {
    const updated = await saveCMSStore({ pages });
    revalidatePath("/", "layout");
    revalidatePath("/projects");
    revalidatePath("/admin/pages");
    return { success: true, message: "Page content saved successfully.", data: updated.pages };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save Database Settings / Connection
 */
export async function saveDatabaseConfigAction(
  dbConfig: Partial<DatabaseConfig>
): Promise<ActionResponse<DatabaseConfig>> {
  try {
    const updated = await saveDatabaseConfig(dbConfig);
    revalidatePath("/admin/database");
    return { success: true, message: "Database connection preferences saved.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save Blog Post directly to MongoDB
 */
export async function saveBlogPostAction(
  postData: Partial<BlogPostItem> & { slug: string; title: string }
): Promise<ActionResponse<BlogPostItem>> {
  try {
    const post = await saveBlogPost(postData);
    revalidatePath("/admin/blogs");
    revalidatePath("/news");
    revalidatePath("/");
    return { success: true, message: "Blog post saved directly to MongoDB.", data: post };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to save blog post" };
  }
}

/**
 * Delete Blog Post from MongoDB
 */
export async function deleteBlogPostAction(slug: string): Promise<ActionResponse<boolean>> {
  try {
    await deleteBlogPost(slug);
    revalidatePath("/admin/blogs");
    revalidatePath("/news");
    revalidatePath("/");
    return { success: true, message: "Blog post deleted.", data: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to delete blog post" };
  }
}

/**
 * Reorder Blog Posts
 */
export async function reorderBlogPostsAction(orderedSlugs: string[]): Promise<ActionResponse<BlogPostItem[]>> {
  try {
    const reordered = await reorderBlogPosts(orderedSlugs);
    revalidatePath("/admin/blogs");
    revalidatePath("/news");
    revalidatePath("/");
    return { success: true, message: "Blog posts order updated in MongoDB.", data: reordered };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to reorder blog posts" };
  }
}

/**
 * Save / Update Navbar Theme in MongoDB
 */
export async function saveNavbarThemeAction(
  themeData: Partial<NavbarThemeItem> & { id: string }
): Promise<ActionResponse<NavbarThemeItem>> {
  try {
    const updated = await saveNavbarTheme(themeData);
    revalidatePath("/", "layout");
    revalidatePath("/admin/global/navbar");
    revalidatePath(`/admin/global/navbar/${updated.id}`);
    return { success: true, message: "Navbar theme saved to MongoDB.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function activateNavbarThemeAction(
  id: string
): Promise<ActionResponse<NavbarThemeItem | null>> {
  try {
    const updated = await activateNavbarTheme(id);
    revalidatePath("/", "layout");
    revalidatePath("/admin/global/navbar");
    return { success: true, message: "Navbar theme activated across live site.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function toggleNavbarActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResponse<NavbarThemeItem | null>> {
  try {
    const updated = await toggleNavbarActive(id, isActive);
    revalidatePath("/", "layout");
    revalidatePath("/admin/global/navbar");
    revalidatePath(`/admin/global/navbar/${id}`);
    return {
      success: true,
      message: isActive
        ? "Navbar activated on live website."
        : "Navbar deactivated (hidden from live website).",
      data: updated,
    };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function setDefaultNavbarThemeAction(
  id: string
): Promise<ActionResponse<NavbarThemeItem | null>> {
  try {
    const updated = await setDefaultNavbarTheme(id);
    revalidatePath("/", "layout");
    revalidatePath("/admin/global/navbar");
    revalidatePath(`/admin/global/navbar/${id}`);
    return {
      success: true,
      message: "Default navbar theme updated.",
      data: updated,
    };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export async function deleteNavbarThemeAction(
  id: string
): Promise<ActionResponse<boolean>> {
  try {
    const target = await getNavbarThemeById(id);
    if (target?.isDefault) {
      return {
        success: false,
        error: "Default navbar theme cannot be deleted. Set another theme as default first.",
      };
    }
    const ok = await deleteNavbarTheme(id);
    if (!ok) {
      return {
        success: false,
        error: "Default navbar theme cannot be deleted.",
      };
    }
    revalidatePath("/", "layout");
    revalidatePath("/admin/global/navbar");
    return { success: true, message: "Navbar theme deleted.", data: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save Global Navbar Settings
 */
export async function updateNavbarAction(
  navbarData: Partial<NavbarSettings>
): Promise<ActionResponse<NavbarSettings>> {
  try {
    const updated = await saveNavbarSettings(navbarData);
    revalidatePath("/", "layout");
    revalidatePath("/admin/global/navbar");
    return { success: true, message: "Navbar settings saved to MongoDB.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Save Global Footer Settings
 */
export async function updateFooterAction(
  footerData: Partial<FooterSettings>
): Promise<ActionResponse<FooterSettings>> {
  try {
    const updated = await saveFooterSettings(footerData);
    revalidatePath("/", "layout");
    revalidatePath("/admin/global/footer");
    return { success: true, message: "Footer settings saved to MongoDB.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Update Admin Profile in MongoDB `profiles` collection & sync to `admin_users`
 */
export async function updateProfileAction(
  profileData: Partial<AdminProfile>
): Promise<ActionResponse<AdminProfile>> {
  try {
    const session = await getSessionPayload();
    const targetUserId = session?.userId || "user-super-admin";

    const userSyncRes = await updateAdminUserRecord(targetUserId, {
      username: profileData.username,
      fullName: profileData.fullName,
      email: profileData.email,
      avatarUrl: profileData.avatarUrl,
      bio: profileData.bio,
      adminTheme: profileData.adminTheme,
    });
    if (!userSyncRes.success && userSyncRes.error && userSyncRes.error !== "User not found.") {
      return { success: false, error: userSyncRes.error };
    }

    const updated =
      targetUserId === "user-super-admin"
        ? await saveAdminProfile(profileData)
        : ({
            username: userSyncRes.data?.username || profileData.username || "",
            fullName: userSyncRes.data?.fullName || profileData.fullName || "",
            email: userSyncRes.data?.email || profileData.email || "",
            role: userSyncRes.data?.roleName || profileData.role || "",
            bio: userSyncRes.data?.bio || profileData.bio || "",
            avatarUrl: userSyncRes.data?.avatarUrl ?? profileData.avatarUrl ?? "",
            adminTheme: userSyncRes.data?.adminTheme || profileData.adminTheme || "dark",
            updatedAt: new Date().toISOString(),
          } as AdminProfile);
    if (userSyncRes.success && userSyncRes.data && session) {
      await createAdminSession({
        userId: userSyncRes.data.id,
        username: userSyncRes.data.username,
        roleId: userSyncRes.data.roleId,
      });
    }

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/profile");
    revalidatePath("/admin/roles");
    return { success: true, message: "Profile updated in MongoDB.", data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Change Admin Security Passcode (syncs both `admin_users` and `profiles`)
 */
export async function changePasswordAction(
  currentPassword: string,
  newPassword: string
): Promise<ActionResponse<void>> {
  try {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "New passcode must be at least 6 characters." };
    }

    const session = await getSessionPayload();
    const targetUserId = session?.userId || "user-super-admin";
    const targetUsername = session?.username || "admin";

    const verify = await verifyUserCredentials(targetUsername, currentPassword);
    if (!verify.ok) {
      return { success: false, error: "Current passcode is incorrect." };
    }

    await updateAdminUserRecord(targetUserId, { password: newPassword });

    if (targetUserId === "user-super-admin") {
      await updateAdminPasscode(currentPassword, newPassword);
    }

    revalidatePath("/admin/profile");
    return { success: true, message: "Master passcode updated successfully." };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Update Contact Inquiry Status
 */
export async function updateInquiryStatusAction(
  id: string,
  status: InquiryStatus
): Promise<ActionResponse<ContactInquiry | null>> {
  try {
    const updated = await updateContactInquiryStatus(id, status);
    revalidatePath("/admin/inquiries");
    return { success: true, data: updated };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Delete Contact Inquiry
 */
export async function deleteInquiryAction(
  id: string
): Promise<ActionResponse<void>> {
  try {
    await deleteContactInquiry(id);
    revalidatePath("/admin/inquiries");
    return { success: true, message: "Inquiry deleted." };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Reset Store to Factory Defaults
 */
export async function resetStoreAction(): Promise<ActionResponse<void>> {
  try {
    await resetCMSStore();
    revalidatePath("/", "layout");
    revalidatePath("/projects");
    revalidatePath("/admin");
    return { success: true, message: "CMS reset to initial studio seed state." };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

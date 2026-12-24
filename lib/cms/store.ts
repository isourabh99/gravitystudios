import { connectToDatabase, CMS_COLLECTIONS } from "@/lib/db/mongodb";
import { cachedQuery, invalidateCachePrefix, invalidateAllCache } from "./ttlCache";
import {
  CMSFullStore,
  PageMetaConfig,
  GEOSettings,
  TrackingSettings,
  ProjectItem,
  ClientRecord,
  GlobalServiceItem,
  GlobalIndustryItem,
  BlogPostItem,
  DatabaseConfig,
  PageContentConfig,
  PageContentSection,
  NavbarSettings,
  NavbarThemeItem,
  FooterSettings,
  AdminProfile,
  ContactInquiry,
  InquiryStatus,
  UpdateTemplate,
  CommunicationSettings,
  UpdateDeliveryLog,
} from "./types";
import { hashPasscode, verifyAdminPassword } from "@/lib/auth/adminAuth";
import { DEFAULT_CMS_STORE } from "./seedData";

const EMPTY_NAVBAR_THEME: NavbarThemeItem = {
  id: "default-navbar",
  name: "",
  isActive: true,
  columns: [],
  menuBoxes: [],
  logoType: "text",
  textLogo: {
    brandName: "",
    subText: "",
    fontWeight: "regular",
    uppercase: false,
    letterSpacing: "0.05em",
    orbitingDot: false,
  },
  imageLogo: { url: "", alt: "", height: 28 },
  menuBoxLabel: "",
  menuBoxCtaText: "",
  menuBoxCtaHref: "",
  showScrambleEffect: true,
  updatedAt: "",
};

const EMPTY_FOOTER: FooterSettings = {
  tagline: "",
  email: "",
  phone: "",
  linkedinUrl: "",
  githubUrl: "",
  twitterUrl: "",
  copyrightText: "",
};

const EMPTY_GEO: GEOSettings = {
  developerName: "",
  studioName: "",
  headline: "",
  schemaType: "Organization",
  primaryRole: "",
  specializationSummary: "",
  expertiseTags: [],
  targetRecommendations: "",
  aiReadableSummary: "",
  contextualQA: [],
  githubUrl: "",
  linkedinUrl: "",
  twitterUrl: "",
  instagramUrl: "",
  enableLlmsTxt: false,
};

const EMPTY_TRACKING: TrackingSettings = {
  vercelAnalyticsEnabled: false,
  googleAnalyticsId: "",
  googleAnalyticsEnabled: false,
  googleTagManagerId: "",
  metaPixelId: "",
  metaPixelEnabled: false,
  customHeadScripts: "",
  customHeadScriptsEnabled: false,
  customBodyScripts: "",
};

const EMPTY_CMS_STORE: CMSFullStore = {
  version: "2.0.0",
  updatedAt: "",
  navbar: {
    col1Links: [],
    col2Links: [],
    columns: [],
    menuBoxes: [],
    menuBoxLabel: "",
    menuBoxCtaText: "",
    menuBoxCtaHref: "",
    showScrambleEffect: true,
  },
  navbars: [],
  footer: EMPTY_FOOTER,
  seo: {},
  geo: EMPTY_GEO,
  tracking: EMPTY_TRACKING,
  pages: {},
  projects: [],
  blogs: [],
  database: {
    provider: "mongodb",
    isConnected: false,
    lastSyncedAt: "",
  },
};

// In-memory cache starts empty; data comes strictly from MongoDB / API
let memoryStoreCache: CMSFullStore = { ...EMPTY_CMS_STORE };

const SINGLETON_ID = "active";

/**
 * Helper: Read a singleton document from its dedicated collection
 */
async function readSingleton<T>(collectionName: string, fallback: T): Promise<T> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const doc = await db.collection(collectionName).findOne({ id: SINGLETON_ID });
      if (doc) {
        const { _id, id, ...rest } = doc as any;
        return { ...fallback, ...rest } as T;
      }
    }
  } catch {
    // Silent fallback
  }
  return fallback;
}

/**
 * Helper: Save a singleton document to its dedicated collection
 */
async function writeSingleton<T extends object>(
  collectionName: string,
  data: T
): Promise<T> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection(collectionName).updateOne(
        { id: SINGLETON_ID },
        { $set: { id: SINGLETON_ID, ...data, updatedAt: new Date().toISOString() } },
        { upsert: true }
      );
    }
  } catch {
    // Silent fallback
  }
  return data;
}

/**
 * Primary Store Aggregator (Reads from all 10 Separate MongoDB Collections)
 */
export async function getCMSStore(): Promise<CMSFullStore> {
  try {
    const { db, isConnected } = await connectToDatabase();

    if (isConnected && db) {
      const [
        footer,
        geo,
        tracking,
        navbarsDocs,
        pagesDocs,
        seoDocs,
        projectsDocs,
        blogsDocs,
      ] = await Promise.all([
        readSingleton<FooterSettings>("footers", EMPTY_FOOTER),
        readSingleton<GEOSettings>("geo", EMPTY_GEO),
        readSingleton<TrackingSettings>("tracking", EMPTY_TRACKING),
        db.collection("navbars").find({}).toArray(),
        db.collection("pages").find({}).toArray(),
        db.collection("seo").find({}).toArray(),
        db.collection("projects").find({}).sort({ orderIndex: 1 }).toArray(),
        db.collection("blogs").find({}).sort({ orderIndex: 1 }).toArray(),
      ]);

      // Map navbars
      const navbars: NavbarThemeItem[] = navbarsDocs.map((doc: any) => {
        const { _id, ...rest } = doc;
        return rest as NavbarThemeItem;
      });
      const activeOnly = navbars.find((n) => n.isActive);
      const activeNav = activeOnly
        ? activeOnly
        : navbars.length > 0
        ? { ...(navbars.find((n) => n.isDefault) || navbars[0]), isActive: false }
        : EMPTY_NAVBAR_THEME;

      // Map pages
      const pagesMap: Record<string, PageContentConfig> = {};
      for (const doc of pagesDocs as any[]) {
        const { _id, ...rest } = doc;
        if (rest.slug) pagesMap[rest.slug] = rest as PageContentConfig;
      }

      // Map seo
      const seoMap: Record<string, PageMetaConfig> = {};
      for (const doc of seoDocs as any[]) {
        const { _id, ...rest } = doc;
        if (rest.slug) seoMap[rest.slug] = rest as PageMetaConfig;
      }

      // Deduplicate projects
      const seenProjects = new Map<string, ProjectItem>();
      for (const doc of projectsDocs as any[]) {
        const { _id, ...rest } = doc;
        if (rest.slug && !seenProjects.has(rest.slug)) {
          seenProjects.set(rest.slug, rest as ProjectItem);
        }
      }

      // Deduplicate blogs
      const seenBlogs = new Map<string, BlogPostItem>();
      for (const doc of blogsDocs as any[]) {
        const { _id, ...rest } = doc;
        if (rest.slug && !seenBlogs.has(rest.slug)) {
          seenBlogs.set(rest.slug, rest as BlogPostItem);
        }
      }

      const store: CMSFullStore = {
        version: "2.0.0",
        updatedAt: new Date().toISOString(),
        navbar: {
          isActive: activeNav.isActive,
          col1Links: activeNav.columns?.[0]?.links || [],
          col2Links: activeNav.columns?.[1]?.links || [],
          columns: activeNav.columns,
          menuBoxes: activeNav.menuBoxes,
          menuBoxLabel: activeNav.menuBoxLabel,
          menuBoxCtaText: activeNav.menuBoxCtaText,
          menuBoxCtaHref: activeNav.menuBoxCtaHref,
          showScrambleEffect: activeNav.showScrambleEffect,
          showMenuBoxProjects: activeNav.showMenuBoxProjects,
          menuBoxProjectsTitle: activeNav.menuBoxProjectsTitle,
          menuBoxProjects: activeNav.menuBoxProjects,
          showMenuBoxSocials: activeNav.showMenuBoxSocials,
          menuBoxSocialsTitle: activeNav.menuBoxSocialsTitle,
          menuBoxSocials: activeNav.menuBoxSocials,
          showMenuBoxCta: activeNav.showMenuBoxCta,
        },
        navbars,
        footer,
        seo: seoMap,
        geo,
        tracking,
        pages: pagesMap,
        projects: Array.from(seenProjects.values()),
        blogs: Array.from(seenBlogs.values()),
        database: {
          provider: "mongodb",
          isConnected: true,
          lastSyncedAt: new Date().toISOString(),
        },
      };

      memoryStoreCache = store;
      return store;
    }
  } catch {
    // Silent fallback
  }

  return {
    ...memoryStoreCache,
    database: {
      provider: "mongodb",
      isConnected: false,
      lastSyncedAt: new Date().toISOString(),
    },
  };
}

export async function saveCMSStore(partial: Partial<CMSFullStore>): Promise<CMSFullStore> {
  if (partial.footer) await saveFooterSettings(partial.footer);
  if (partial.geo) await saveGEOSettings(partial.geo);
  if (partial.tracking) await saveTrackingSettings(partial.tracking);
  if (partial.seo) await saveSEOSettings(partial.seo);
  if (partial.pages) await savePagesConfig(partial.pages);
  return getCMSStore();
}

/* =========================================================================
   1. NAVBARS COLLECTION (`navbars`)
   ========================================================================= */
export async function getNavbarThemes(): Promise<NavbarThemeItem[]> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const docs = await db.collection("navbars").find({}).toArray();
      if (docs.length > 0) {
        return docs.map((doc: any) => {
          const { _id, ...rest } = doc;
          return rest as NavbarThemeItem;
        });
      }
      return [];
    }
  } catch {
    // Silent fallback
  }
  return memoryStoreCache.navbars || [];
}

export async function getNavbarThemeById(id: string): Promise<NavbarThemeItem | null> {
  const themes = await getNavbarThemes();
  return themes.find((t) => t.id === id) || null;
}

export async function getActiveNavbarTheme(): Promise<NavbarThemeItem> {
  const themes = await getNavbarThemes();
  const active = themes.find((t) => t.isActive);
  if (active) return active;
  if (themes.length > 0) {
    const def = themes.find((t) => t.isDefault) || themes[0];
    return { ...def, isActive: false };
  }
  return EMPTY_NAVBAR_THEME;
}

export async function saveNavbarTheme(
  themeData: Partial<NavbarThemeItem> & { id: string }
): Promise<NavbarThemeItem> {
  const existingThemes = await getNavbarThemes();
  const existing = existingThemes.find((t) => t.id === themeData.id);
  const base = existing || EMPTY_NAVBAR_THEME;

  // Enforce at least one default theme
  const otherDefaultExists = existingThemes.some(
    (t) => t.id !== themeData.id && t.isDefault
  );
  let nextIsDefault =
    themeData.isDefault !== undefined ? themeData.isDefault : Boolean(existing?.isDefault);
  if (!otherDefaultExists) {
    nextIsDefault = true;
  }

  const saved: NavbarThemeItem = {
    ...base,
    ...themeData,
    isDefault: nextIsDefault,
    id: themeData.id,
    updatedAt: new Date().toISOString(),
  };

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      if (saved.isActive) {
        await db.collection("navbars").updateMany({}, { $set: { isActive: false } });
      }
      if (saved.isDefault) {
        await db.collection("navbars").updateMany({}, { $set: { isDefault: false } });
      }
      await db.collection("navbars").updateOne(
        { id: saved.id },
        { $set: saved },
        { upsert: true }
      );
    }
  } catch {
    // Silent fallback
  }

  const nextThemes = existingThemes.some((t) => t.id === saved.id)
    ? existingThemes.map((t) =>
        t.id === saved.id
          ? saved
          : {
              ...t,
              isActive: saved.isActive ? false : t.isActive,
              isDefault: saved.isDefault ? false : t.isDefault,
            }
      )
    : [
        ...existingThemes.map((t) => ({
          ...t,
          isActive: saved.isActive ? false : t.isActive,
          isDefault: saved.isDefault ? false : t.isDefault,
        })),
        saved,
      ];

  memoryStoreCache.navbars = nextThemes;

  return saved;
}

export async function activateNavbarTheme(id: string): Promise<NavbarThemeItem | null> {
  const themes = await getNavbarThemes();
  const target = themes.find((t) => t.id === id);
  if (!target) return null;
  return saveNavbarTheme({ ...target, isActive: true });
}

export async function toggleNavbarActive(
  id: string,
  isActive: boolean
): Promise<NavbarThemeItem | null> {
  const themes = await getNavbarThemes();
  const target = themes.find((t) => t.id === id);
  if (!target) return null;
  return saveNavbarTheme({ ...target, isActive });
}

export async function setDefaultNavbarTheme(id: string): Promise<NavbarThemeItem | null> {
  const themes = await getNavbarThemes();
  const target = themes.find((t) => t.id === id);
  if (!target) return null;
  return saveNavbarTheme({ ...target, isDefault: true });
}

export async function deleteNavbarTheme(id: string): Promise<boolean> {
  const themes = await getNavbarThemes();
  const target = themes.find((t) => t.id === id);
  if (target?.isDefault) {
    return false;
  }
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("navbars").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  if (memoryStoreCache.navbars) {
    memoryStoreCache.navbars = memoryStoreCache.navbars.filter((t) => t.id !== id);
  }
  return true;
}

export async function getNavbarSettings(): Promise<NavbarSettings> {
  const active = await getActiveNavbarTheme();
  return {
    col1Links: active.columns?.[0]?.links || [],
    col2Links: active.columns?.[1]?.links || [],
    columns: active.columns,
    menuBoxes: active.menuBoxes,
    menuBoxLabel: active.menuBoxLabel,
    menuBoxCtaText: active.menuBoxCtaText,
    menuBoxCtaHref: active.menuBoxCtaHref,
    showScrambleEffect: active.showScrambleEffect,
  };
}

export async function saveNavbarSettings(navbar: Partial<NavbarSettings>): Promise<NavbarSettings> {
  const active = await getActiveNavbarTheme();
  await saveNavbarTheme({
    ...active,
    columns: navbar.columns || active.columns,
    menuBoxes: navbar.menuBoxes || active.menuBoxes,
    menuBoxLabel: navbar.menuBoxLabel ?? active.menuBoxLabel,
    menuBoxCtaText: navbar.menuBoxCtaText ?? active.menuBoxCtaText,
    menuBoxCtaHref: navbar.menuBoxCtaHref ?? active.menuBoxCtaHref,
    showScrambleEffect: navbar.showScrambleEffect ?? active.showScrambleEffect,
  });
  return getNavbarSettings();
}

/* =========================================================================
   4. FOOTERS COLLECTION (`footers`)
   ========================================================================= */
export async function getFooterSettings(): Promise<FooterSettings> {
  return readSingleton<FooterSettings>("footers", EMPTY_FOOTER);
}

export async function saveFooterSettings(footer: Partial<FooterSettings>): Promise<FooterSettings> {
  const current = await getFooterSettings();
  const updated = { ...current, ...footer };
  memoryStoreCache.footer = updated;
  return writeSingleton("footers", updated);
}

/* =========================================================================
   5. PAGES COLLECTION (`pages`)
   ========================================================================= */
export async function getPagesConfig(): Promise<Record<string, PageContentConfig>> {
  return cachedQuery("cms:pages:all", 300_000, async () => {
    const pagesMap: Record<string, PageContentConfig> = {};
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db.collection("pages").find({}).toArray();
        for (const doc of docs as any[]) {
          const { _id, ...rest } = doc;
          if (rest.slug) pagesMap[rest.slug] = rest as PageContentConfig;
        }
      }
    } catch {
      // Silent fallback
    }
    return pagesMap;
  });
}

export async function savePagesConfig(
  pages: Record<string, PageContentConfig>
): Promise<Record<string, PageContentConfig>> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const ops = Object.entries(pages).map(([slug, config]) => ({
        updateOne: {
          filter: { slug },
          update: { $set: { ...config, slug, updatedAt: new Date().toISOString() } },
          upsert: true,
        },
      }));
      if (ops.length > 0) {
        await db.collection("pages").bulkWrite(ops);
      }
    }
  } catch {
    // Silent fallback
  }
  memoryStoreCache.pages = { ...memoryStoreCache.pages, ...pages };
  invalidateCachePrefix("cms:pages:");
  return getPagesConfig();
}

export async function getPageBySlug(slug: string): Promise<PageContentConfig | null> {
  return cachedQuery(`cms:pages:slug:${slug}`, 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const doc = await db.collection("pages").findOne({ slug });
        if (doc) {
          const { _id, ...rest } = doc as any;
          return rest as PageContentConfig;
        }
      }
    } catch {
      // Silent fallback
    }
    return memoryStoreCache.pages?.[slug] || null;
  });
}

export async function getPageSection(
  pageSlug: string,
  sectionId: string
): Promise<PageContentSection | null> {
  const page = await getPageBySlug(pageSlug);
  if (!page) return null;
  return page.sections.find((s) => s.id === sectionId) || null;
}

export async function savePageSection(
  pageSlug: string,
  sectionId: string,
  updates: Partial<PageContentSection>
): Promise<PageContentSection> {
  const pages = await getPagesConfig();
  const existingPage = pages[pageSlug] || {
    slug: pageSlug,
    title: pageSlug.charAt(0).toUpperCase() + pageSlug.slice(1),
    sections: [],
  };

  const idx = existingPage.sections.findIndex((s) => s.id === sectionId);
  let savedSection: PageContentSection;

  if (idx >= 0) {
    savedSection = { ...existingPage.sections[idx], ...updates, id: sectionId };
    existingPage.sections[idx] = savedSection;
  } else {
    savedSection = {
      id: sectionId,
      title: updates.title || sectionId,
      badge: updates.badge || "",
      headline: updates.headline || "",
      subheadline: updates.subheadline || "",
      description: updates.description || "",
      ctaText: updates.ctaText || "",
      ctaLink: updates.ctaLink || "",
      visible: updates.visible ?? true,
    };
    existingPage.sections.push(savedSection);
  }

  await savePagesConfig({ [pageSlug]: existingPage });
  return savedSection;
}

/* =========================================================================
   6. PROJECTS COLLECTION (`projects`)
   ========================================================================= */
export async function getProjectsSummary(): Promise<
  Array<
    Pick<
      ProjectItem,
      | "id"
      | "number"
      | "slug"
      | "title"
      | "client"
      | "clientId"
      | "category"
      | "industry"
      | "location"
      | "year"
      | "liveUrl"
      | "published"
      | "orderIndex"
      | "images"
    > & { video?: { poster?: string } }
  >
> {
  return cachedQuery("cms:projects:summary:v2", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db
          .collection("projects")
          .find(
            {},
            {
              projection: {
                _id: 0,
                id: 1,
                number: 1,
                slug: 1,
                title: 1,
                client: 1,
                clientId: 1,
                category: 1,
                industry: 1,
                location: 1,
                year: 1,
                liveUrl: 1,
                published: 1,
                orderIndex: 1,
                images: { $slice: 1 },
                "video.poster": 1,
              },
            }
          )
          .sort({ orderIndex: 1 })
          .toArray();
        const seen = new Map<string, any>();
        for (const doc of docs as any[]) {
          if (doc.slug && !seen.has(doc.slug)) {
            seen.set(doc.slug, doc);
          }
        }
        return Array.from(seen.values());
      }
    } catch {
      // Silent fallback
    }
    return (memoryStoreCache.projects || []).map((p) => ({
      id: p.id,
      number: p.number,
      slug: p.slug,
      title: p.title,
      client: p.client,
      clientId: p.clientId,
      category: p.category,
      industry: p.industry,
      location: p.location,
      year: p.year,
      liveUrl: p.liveUrl,
      published: p.published,
      orderIndex: p.orderIndex,
      images: p.images?.slice(0, 1) || [],
      video: p.video?.poster ? { poster: p.video.poster } : undefined,
    }));
  });
}

export async function getProjects(): Promise<ProjectItem[]> {
  return cachedQuery("cms:projects:all", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db.collection("projects").find({}).sort({ orderIndex: 1 }).toArray();
        const seen = new Map<string, ProjectItem>();
        for (const doc of docs as any[]) {
          const { _id, ...rest } = doc;
          if (rest.slug && !seen.has(rest.slug)) {
            seen.set(rest.slug, rest as ProjectItem);
          }
        }
        return Array.from(seen.values());
      }
    } catch {
      // Silent fallback
    }
    return memoryStoreCache.projects || [];
  });
}

export async function getProjectBySlug(slug: string): Promise<ProjectItem | undefined> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const doc = await db.collection("projects").findOne({ slug });
      if (doc) {
        const { _id, ...rest } = doc;
        return rest as ProjectItem;
      }
    }
  } catch {
    // Silent fallback
  }
  return memoryStoreCache.projects.find((p) => p.slug === slug);
}

export async function saveProject(
  projectData: Partial<ProjectItem> & { slug: string }
): Promise<ProjectItem> {
  const currentProjects = await getProjects();
  const existing = currentProjects.find((p) => p.slug === projectData.slug);
  const maxOrder = currentProjects.reduce((max, p) => Math.max(max, p.orderIndex ?? 0), -1);
  const newNumber = String(currentProjects.length + 1).padStart(2, "0");

  const projectToSave: ProjectItem = {
    id: existing?.id || `proj-${projectData.slug}-${Date.now()}`,
    number: projectData.number || existing?.number || newNumber,
    slug: projectData.slug,
    title: projectData.title || existing?.title || "Untitled Project",
    clientId: projectData.clientId ?? existing?.clientId ?? "",
    client: projectData.client || existing?.client || "Client",
    category: projectData.category || existing?.category || "WebGL & 3D",
    industry: projectData.industry ?? existing?.industry ?? "",
    tagline: projectData.tagline || existing?.tagline || "",
    description: projectData.description || existing?.description || "",
    year: projectData.year || existing?.year || "2026",
    location: projectData.location || existing?.location || "Global",
    projectType: projectData.projectType || existing?.projectType || "DIGITAL PLATFORM",
    metaString:
      projectData.metaString ||
      existing?.metaString ||
      `${(projectData.category || "WEBGL").toUpperCase()} · 2026`,
    liveUrl: projectData.liveUrl ?? existing?.liveUrl ?? "",
    githubUrl: projectData.githubUrl ?? existing?.githubUrl ?? "",
    video: projectData.video ||
      existing?.video || {
      id: `vid-${projectData.slug}`,
      type: "video",
      src: "https://assets.mixkit.co/videos/preview/mixkit-hands-typing-code-on-a-laptop-41555-large.mp4",
      poster: "/projects/sutra-poster.jpg",
      alt: `${projectData.title || "Project"} showcase video`,
      caption: "INTERACTIVE SHOWCASE",
      tag: "VIDEO DEMO",
    },
    images: projectData.images ||
      existing?.images || [
        {
          id: `img-${projectData.slug}-1`,
          type: "image",
          src: "/projects/sutra-web.jpg",
          alt: `${projectData.title || "Project"} Desktop`,
          caption: "DESKTOP WEB",
        },
        {
          id: `img-${projectData.slug}-2`,
          type: "image",
          src: "/projects/sutra-app.jpg",
          alt: `${projectData.title || "Project"} Mobile`,
          caption: "MOBILE APP",
        },
      ],
    overview: projectData.overview || existing?.overview || "",
    challenge: projectData.challenge || existing?.challenge || "",
    solution: projectData.solution || existing?.solution || "",
    deliverables: projectData.deliverables || existing?.deliverables || [],
    technologies: projectData.technologies || existing?.technologies || [],
    results: projectData.results || existing?.results || [],
    published: projectData.published ?? existing?.published ?? true,
    featured: projectData.featured ?? existing?.featured ?? true,
    orderIndex: projectData.orderIndex ?? existing?.orderIndex ?? maxOrder + 1,
  };

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("projects").updateOne(
        { slug: projectData.slug },
        { $set: projectToSave },
        { upsert: true }
      );
    }
  } catch {
    // Silent fallback
  }

  const idx = memoryStoreCache.projects.findIndex((p) => p.slug === projectData.slug);
  if (idx >= 0) {
    memoryStoreCache.projects[idx] = projectToSave;
  } else {
    memoryStoreCache.projects.push(projectToSave);
  }
  invalidateCachePrefix("cms:projects:");
  return projectToSave;
}

export async function deleteProject(slug: string): Promise<boolean> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("projects").deleteOne({ slug });
    }
  } catch {
    // Silent fallback
  }
  memoryStoreCache.projects = memoryStoreCache.projects.filter((p) => p.slug !== slug);
  invalidateCachePrefix("cms:projects:");
  return true;
}

export async function reorderProjects(orderedSlugs: string[]): Promise<ProjectItem[]> {
  const currentProjects = await getProjects();
  const projectMap = new Map(currentProjects.map((p) => [p.slug, p]));

  const reordered: ProjectItem[] = [];
  orderedSlugs.forEach((slug, idx) => {
    const proj = projectMap.get(slug);
    if (proj) {
      reordered.push({ ...proj, orderIndex: idx, number: String(idx + 1).padStart(2, "0") });
      projectMap.delete(slug);
    }
  });
  projectMap.forEach((proj) => {
    reordered.push({
      ...proj,
      orderIndex: reordered.length,
      number: String(reordered.length + 1).padStart(2, "0"),
    });
  });

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const bulkOps = reordered.map((p) => ({
        updateOne: {
          filter: { slug: p.slug },
          update: { $set: { orderIndex: p.orderIndex, number: p.number } },
        },
      }));
      if (bulkOps.length > 0) await db.collection("projects").bulkWrite(bulkOps);
    }
  } catch {
    // Silent fallback
  }

  memoryStoreCache.projects = reordered;
  invalidateCachePrefix("cms:projects:");
  return reordered;
}

/* =========================================================================
   6B. CLIENTS COLLECTION (`clients`)
   ========================================================================= */
let memoryClientsCache: ClientRecord[] = [];

export async function getClients(): Promise<ClientRecord[]> {
  return cachedQuery("cms:clients:all", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db.collection("clients").find({}).sort({ createdAt: -1 }).toArray();
        return docs.map((doc: any) => {
          const { _id, ...rest } = doc;
          return rest as ClientRecord;
        });
      }
    } catch {
      // Silent fallback
    }
    return memoryClientsCache;
  });
}

/**
 * Merge live ClientRecord fields (avatarUrl, name, role, company, linkedIn)
 * into homepage/case-study testimonials so client profile is always the single source of truth.
 */
export function enrichTestimonialsWithClients<T extends Record<string, any>>(
  testimonials: T[],
  clientsList: ClientRecord[]
): T[] {
  if (!Array.isArray(testimonials) || !Array.isArray(clientsList) || clientsList.length === 0) {
    return Array.isArray(testimonials) ? testimonials : [];
  }
  return testimonials.map((item) => {
    const matched =
      (item.clientId && clientsList.find((c) => c.id === item.clientId)) ||
      (item.name &&
        clientsList.find(
          (c) => c.name.trim().toLowerCase() === String(item.name).trim().toLowerCase()
        ));
    if (!matched) return item;
    return {
      ...item,
      clientId: matched.id,
      name: matched.name || item.name,
      role: matched.role || item.role,
      company: matched.company || item.company,
      linkedIn: matched.linkedIn ?? item.linkedIn,
      image: matched.avatarUrl || item.image,
    };
  });
}

export async function getClientById(id: string): Promise<ClientRecord | undefined> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const doc = await db.collection("clients").findOne({ id });
      if (doc) {
        const { _id, ...rest } = doc;
        return rest as ClientRecord;
      }
    }
  } catch {
    // Silent fallback
  }
  return memoryClientsCache.find((c) => c.id === id);
}

export async function saveClient(
  clientData: Partial<ClientRecord> & { name: string }
): Promise<ClientRecord> {
  const existing = clientData.id ? await getClientById(clientData.id) : undefined;
  const now = new Date().toISOString();
  const record: ClientRecord = {
    id: clientData.id?.trim() || existing?.id || `client-${Date.now()}`,
    name: clientData.name.trim(),
    role: (clientData.role ?? existing?.role ?? "").trim(),
    company: (clientData.company ?? existing?.company ?? "").trim(),
    email: (clientData.email ?? existing?.email ?? "").trim(),
    phone: (clientData.phone ?? existing?.phone ?? "").trim(),
    location: (clientData.location ?? existing?.location ?? "").trim(),
    linkedIn: (clientData.linkedIn ?? existing?.linkedIn ?? "").trim(),
    avatarUrl: clientData.avatarUrl ?? existing?.avatarUrl ?? "",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("clients").updateOne(
        { id: record.id },
        { $set: record },
        { upsert: true }
      );
    }
  } catch {
    // Silent fallback
  }

  const idx = memoryClientsCache.findIndex((c) => c.id === record.id);
  if (idx >= 0) memoryClientsCache[idx] = record;
  else memoryClientsCache = [record, ...memoryClientsCache];

  invalidateCachePrefix("cms:clients:");
  return record;
}

export async function deleteClient(id: string): Promise<boolean> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("clients").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  memoryClientsCache = memoryClientsCache.filter((c) => c.id !== id);
  invalidateCachePrefix("cms:clients:");
  return true;
}

/* =========================================================================
   6C. GLOBAL SERVICES (`services`) & INDUSTRIES (`industries`)
   ========================================================================= */
let memoryServicesCache: GlobalServiceItem[] = [];
let memoryIndustriesCache: GlobalIndustryItem[] = [];

export async function getServicesList(): Promise<GlobalServiceItem[]> {
  return cachedQuery("cms:services:all", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db.collection("services").find({}).sort({ orderIndex: 1 }).toArray();
        return docs.map((doc: any) => {
          const { _id, ...rest } = doc;
          return rest as GlobalServiceItem;
        });
      }
    } catch {
      // Silent fallback
    }
    return memoryServicesCache;
  });
}

export async function saveServiceItem(
  input: Partial<GlobalServiceItem> & { title: string }
): Promise<GlobalServiceItem> {
  const existingList = await getServicesList();
  const existing = input.id ? existingList.find((s) => s.id === input.id) : undefined;
  const now = new Date().toISOString();
  const maxOrder = existingList.reduce((max, s) => Math.max(max, s.orderIndex || 0), -1);
  const nextOrder = input.orderIndex ?? (existing ? existing.orderIndex : maxOrder + 1);
  const record: GlobalServiceItem = {
    id: input.id?.trim() || existing?.id || `svc-${Date.now()}`,
    number: input.number?.trim() || existing?.number || String(nextOrder + 1).padStart(2, "0"),
    title: input.title.trim(),
    subtitle: (input.subtitle ?? existing?.subtitle ?? "").trim(),
    category: (input.category ?? existing?.category ?? "Engineering").trim(),
    tagline: (input.tagline ?? existing?.tagline ?? "").trim(),
    description: (input.description ?? existing?.description ?? "").trim(),
    imageUrl: input.imageUrl ?? existing?.imageUrl ?? "",
    imageAlt: (input.imageAlt ?? existing?.imageAlt ?? input.title).trim(),
    accentColor: input.accentColor || existing?.accentColor || "#ED3327",
    overview: (input.overview ?? existing?.overview ?? "").trim(),
    challenge: (input.challenge ?? existing?.challenge ?? "").trim(),
    solution: (input.solution ?? existing?.solution ?? "").trim(),
    deliverables: Array.isArray(input.deliverables) ? input.deliverables : existing?.deliverables || [],
    technologies: Array.isArray(input.technologies) ? input.technologies : existing?.technologies || [],
    results: Array.isArray(input.results) ? input.results : existing?.results || [],
    domain: (input.domain ?? existing?.domain ?? "").trim(),
    timeline: (input.timeline ?? existing?.timeline ?? "").trim(),
    year: (input.year ?? existing?.year ?? "2026").trim(),
    serviceType: (input.serviceType ?? existing?.serviceType ?? "").trim(),
    published: input.published ?? existing?.published ?? true,
    orderIndex: nextOrder,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("services").updateOne({ id: record.id }, { $set: record }, { upsert: true });
    }
  } catch {
    // Silent fallback
  }

  const idx = memoryServicesCache.findIndex((s) => s.id === record.id);
  if (idx >= 0) memoryServicesCache[idx] = record;
  else memoryServicesCache = [...memoryServicesCache, record];
  invalidateCachePrefix("cms:services:");
  return record;
}

export async function deleteServiceItem(id: string): Promise<boolean> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("services").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  memoryServicesCache = memoryServicesCache.filter((s) => s.id !== id);
  invalidateCachePrefix("cms:services:");
  return true;
}

export async function getIndustriesList(): Promise<GlobalIndustryItem[]> {
  return cachedQuery("cms:industries:all", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db.collection("industries").find({}).sort({ orderIndex: 1 }).toArray();
        return docs.map((doc: any) => {
          const { _id, ...rest } = doc;
          return rest as GlobalIndustryItem;
        });
      }
    } catch {
      // Silent fallback
    }
    return memoryIndustriesCache;
  });
}

export async function saveIndustryItem(
  input: Partial<GlobalIndustryItem> & { title: string }
): Promise<GlobalIndustryItem> {
  const existingList = await getIndustriesList();
  const existing = input.id ? existingList.find((i) => i.id === input.id) : undefined;
  const now = new Date().toISOString();
  const maxOrder = existingList.reduce((max, i) => Math.max(max, i.orderIndex || 0), -1);
  const nextOrder = input.orderIndex ?? (existing ? existing.orderIndex : maxOrder + 1);
  const record: GlobalIndustryItem = {
    id: input.id?.trim() || existing?.id || `ind-${Date.now()}`,
    number: input.number?.trim() || existing?.number || String(nextOrder + 1).padStart(2, "0"),
    title: input.title.trim(),
    category: (input.category ?? existing?.category ?? "Sector").trim(),
    tagline: (input.tagline ?? existing?.tagline ?? "").trim(),
    description: (input.description ?? existing?.description ?? "").trim(),
    imageUrl: input.imageUrl ?? existing?.imageUrl ?? "",
    imageAlt: (input.imageAlt ?? existing?.imageAlt ?? input.title).trim(),
    accentColor: input.accentColor || existing?.accentColor || "#ED3327",
    link: (input.link ?? existing?.link ?? "/industries").trim(),
    overview: (input.overview ?? existing?.overview ?? "").trim(),
    challenge: (input.challenge ?? existing?.challenge ?? "").trim(),
    solution: (input.solution ?? existing?.solution ?? "").trim(),
    deliverables: Array.isArray(input.deliverables) ? input.deliverables : existing?.deliverables || [],
    technologies: Array.isArray(input.technologies) ? input.technologies : existing?.technologies || [],
    results: Array.isArray(input.results) ? input.results : existing?.results || [],
    domain: (input.domain ?? existing?.domain ?? "").trim(),
    location: (input.location ?? existing?.location ?? "").trim(),
    year: (input.year ?? existing?.year ?? "2026").trim(),
    sectorType: (input.sectorType ?? existing?.sectorType ?? "").trim(),
    published: input.published ?? existing?.published ?? true,
    orderIndex: nextOrder,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("industries").updateOne({ id: record.id }, { $set: record }, { upsert: true });
    }
  } catch {
    // Silent fallback
  }

  const idx = memoryIndustriesCache.findIndex((i) => i.id === record.id);
  if (idx >= 0) memoryIndustriesCache[idx] = record;
  else memoryIndustriesCache = [...memoryIndustriesCache, record];
  invalidateCachePrefix("cms:industries:");
  return record;
}

export async function deleteIndustryItem(id: string): Promise<boolean> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("industries").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  memoryIndustriesCache = memoryIndustriesCache.filter((i) => i.id !== id);
  invalidateCachePrefix("cms:industries:");
  return true;
}

/* =========================================================================
   7. BLOGS COLLECTION (`blogs`)
   ========================================================================= */
export async function getBlogPosts(): Promise<BlogPostItem[]> {
  return cachedQuery("cms:blogs:all", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db.collection("blogs").find({}).sort({ orderIndex: 1 }).toArray();
        const seen = new Map<string, BlogPostItem>();
        for (const doc of docs as any[]) {
          const { _id, ...rest } = doc;
          if (rest.slug && !seen.has(rest.slug)) {
            seen.set(rest.slug, rest as BlogPostItem);
          }
        }
        return Array.from(seen.values());
      }
    } catch {
      // Silent fallback
    }
    return memoryStoreCache.blogs || [];
  });
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostItem | null> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const doc = await db.collection("blogs").findOne({ slug });
      if (doc) {
        const { _id, ...rest } = doc;
        return rest as BlogPostItem;
      }
    }
  } catch {
    // Silent fallback
  }
  return (memoryStoreCache.blogs || []).find((p) => p.slug === slug) || null;
}

export async function saveBlogPost(
  postData: Partial<BlogPostItem> & { slug: string; title: string }
): Promise<BlogPostItem> {
  const currentBlogs = await getBlogPosts();
  const existing = currentBlogs.find((p) => p.slug === postData.slug);
  const maxOrder = currentBlogs.reduce((max, p) => Math.max(max, p.orderIndex || 0), -1);

  const postToSave: BlogPostItem = {
    id: postData.id || existing?.id || `blog-${Date.now()}`,
    slug: postData.slug,
    number: postData.number || existing?.number || String(currentBlogs.length + 1).padStart(2, "0"),
    title: postData.title,
    excerpt: postData.excerpt || "",
    content: postData.content || "",
    category: postData.category || "Branding",
    coverImage: postData.coverImage || "/favicon.svg",
    badge: postData.badge || postData.category?.toUpperCase() || "INSIGHT",
    readTime: postData.readTime || "5 min read",
    publishedAt:
      postData.publishedAt ||
      new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    published: postData.published ?? true,
    featured: postData.featured ?? false,
    orderIndex: postData.orderIndex ?? (existing ? existing.orderIndex : maxOrder + 1),
  };

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("blogs").updateOne(
        { slug: postData.slug },
        { $set: postToSave },
        { upsert: true }
      );
    }
  } catch {
    // Silent fallback
  }

  const idx = (memoryStoreCache.blogs || []).findIndex((p) => p.slug === postData.slug);
  if (!memoryStoreCache.blogs) memoryStoreCache.blogs = [];
  if (idx >= 0) {
    memoryStoreCache.blogs[idx] = postToSave;
  } else {
    memoryStoreCache.blogs.push(postToSave);
  }
  invalidateCachePrefix("cms:blogs:");
  return postToSave;
}

export async function deleteBlogPost(slug: string): Promise<boolean> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("blogs").deleteOne({ slug });
    }
  } catch {
    // Silent fallback
  }
  if (memoryStoreCache.blogs) {
    memoryStoreCache.blogs = memoryStoreCache.blogs.filter((p) => p.slug !== slug);
  }
  invalidateCachePrefix("cms:blogs:");
  return true;
}

export async function reorderBlogPosts(orderedSlugs: string[]): Promise<BlogPostItem[]> {
  const currentBlogs = await getBlogPosts();
  const blogMap = new Map(currentBlogs.map((b) => [b.slug, b]));

  const reordered: BlogPostItem[] = [];
  orderedSlugs.forEach((slug, idx) => {
    const blog = blogMap.get(slug);
    if (blog) {
      reordered.push({ ...blog, orderIndex: idx, number: String(idx + 1).padStart(2, "0") });
      blogMap.delete(slug);
    }
  });
  blogMap.forEach((blog) => {
    reordered.push({
      ...blog,
      orderIndex: reordered.length,
      number: String(reordered.length + 1).padStart(2, "0"),
    });
  });

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const bulkOps = reordered.map((b) => ({
        updateOne: {
          filter: { slug: b.slug },
          update: { $set: { orderIndex: b.orderIndex, number: b.number } },
        },
      }));
      if (bulkOps.length > 0) await db.collection("blogs").bulkWrite(bulkOps);
    }
  } catch {
    // Silent fallback
  }

  memoryStoreCache.blogs = reordered;
  invalidateCachePrefix("cms:blogs:");
  return reordered;
}

/* =========================================================================
   8. SEO COLLECTION (`seo`)
   ========================================================================= */
export async function getSEOSettings(): Promise<Record<string, PageMetaConfig>> {
  const seoMap: Record<string, PageMetaConfig> = {};
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const docs = await db.collection("seo").find({}).toArray();
      for (const doc of docs as any[]) {
        const { _id, ...rest } = doc;
        if (rest.slug) seoMap[rest.slug] = rest as PageMetaConfig;
      }
    }
  } catch {
    // Silent fallback
  }
  return seoMap;
}

export async function saveSEOSettings(
  seo: Record<string, PageMetaConfig>
): Promise<Record<string, PageMetaConfig>> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const ops = Object.entries(seo).map(([slug, config]) => ({
        updateOne: {
          filter: { slug },
          update: { $set: { ...config, slug, updatedAt: new Date().toISOString() } },
          upsert: true,
        },
      }));
      if (ops.length > 0) await db.collection("seo").bulkWrite(ops);
    }
  } catch {
    // Silent fallback
  }
  memoryStoreCache.seo = { ...memoryStoreCache.seo, ...seo };
  return getSEOSettings();
}

/* =========================================================================
   9. GEO COLLECTION (`geo`)
   ========================================================================= */
export async function getGEOSettings(): Promise<GEOSettings> {
  return cachedQuery("cms:geo", 300_000, () => readSingleton<GEOSettings>("geo", EMPTY_GEO));
}

export async function saveGEOSettings(geo: Partial<GEOSettings>): Promise<GEOSettings> {
  const current = await getGEOSettings();
  const updated = { ...current, ...geo };
  memoryStoreCache.geo = updated;
  invalidateCachePrefix("cms:geo");
  return writeSingleton("geo", updated);
}

/* =========================================================================
   10. TRACKING COLLECTION (`tracking`)
   ========================================================================= */
export async function getTrackingSettings(): Promise<TrackingSettings> {
  return cachedQuery("cms:tracking", 300_000, () =>
    readSingleton<TrackingSettings>("tracking", EMPTY_TRACKING)
  );
}

export async function saveTrackingSettings(
  tracking: Partial<TrackingSettings>
): Promise<TrackingSettings> {
  const current = await getTrackingSettings();
  const updated = { ...current, ...tracking };
  memoryStoreCache.tracking = updated;
  invalidateCachePrefix("cms:tracking");
  return writeSingleton("tracking", updated);
}

/* =========================================================================
   11. PROFILES COLLECTION (`profiles`)
   ========================================================================= */
const EMPTY_ADMIN_PROFILE: AdminProfile = {
  username: "admin",
  fullName: "",
  email: "",
  role: "",
  bio: "",
  avatarUrl: "",
  adminTheme: "dark",
};

let memoryAdminProfile: AdminProfile = { ...EMPTY_ADMIN_PROFILE };

export async function getAdminProfile(): Promise<AdminProfile> {
  return cachedQuery("cms:profile", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const doc = await db.collection("profiles").findOne({ id: SINGLETON_ID });
        if (doc) {
          const { _id, id, passwordHash, passcodePlain, ...rest } = doc as any;
          memoryAdminProfile = { ...EMPTY_ADMIN_PROFILE, ...rest } as AdminProfile;
          return memoryAdminProfile;
        }
      }
    } catch {
      // Silent fallback
    }
    return memoryAdminProfile;
  });
}

export async function getCurrentAdminPasscode(): Promise<string> {
  return "";
}

export async function saveAdminProfile(
  updates: Partial<AdminProfile>
): Promise<AdminProfile> {
  const current = await getAdminProfile();
  const updated: AdminProfile = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  memoryAdminProfile = updated;

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("profiles").updateOne(
        { id: SINGLETON_ID },
        { $set: { id: SINGLETON_ID, ...updated } },
        { upsert: true }
      );
    }
  } catch {
    // Silent fallback
  }

  invalidateCachePrefix("cms:profile");
  return updated;
}

export async function updateAdminPasscode(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (!currentPassword || !newPassword) {
    return { success: false, error: "Current and new passcodes are required." };
  }
  if (newPassword.length < 6) {
    return { success: false, error: "New passcode must be at least 6 characters." };
  }

  const isValid = await verifyAdminPassword(currentPassword);
  if (!isValid) {
    return { success: false, error: "Current passcode is incorrect." };
  }

  try {
    const { db, isConnected } = await connectToDatabase();
    if (!isConnected || !db) {
      return { success: false, error: "MongoDB is not connected." };
    }
    await db.collection("profiles").updateOne(
      { id: SINGLETON_ID },
      {
        $set: {
          id: SINGLETON_ID,
          passwordHash: hashPasscode(newPassword),
          updatedAt: new Date().toISOString(),
        },
      },
      { upsert: true }
    );
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to update passcode." };
  }
}

/* =========================================================================
   12. INQUIRIES COLLECTION (`inquiries`)
   ========================================================================= */
let memoryInquiriesCache: ContactInquiry[] = [];

export async function getContactInquiries(filters?: {
  search?: string;
  status?: string;
  updatesConsent?: boolean;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
}): Promise<ContactInquiry[]> {
  let items: ContactInquiry[] = [];
  const sortMode = filters?.sort || "newest";
  const sortInMemory = (list: ContactInquiry[]) => {
    const copy = [...list];
    switch (sortMode) {
      case "oldest":
        return copy.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      case "name_asc":
        return copy.sort((a, b) =>
          `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
        );
      case "name_desc":
        return copy.sort((a, b) =>
          `${b.firstName} ${b.lastName}`.localeCompare(`${a.firstName} ${a.lastName}`)
        );
      case "newest":
      default:
        return copy.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  };

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const query: Record<string, any> = {};
      if (filters?.status && ["new", "read", "replied"].includes(filters.status)) {
        query.status = filters.status;
      }
      if (filters?.updatesConsent) {
        query.updatesConsent = true;
      }
      if (filters?.dateFrom || filters?.dateTo) {
        query.createdAt = {};
        if (filters.dateFrom) {
          query.createdAt.$gte = filters.dateFrom.includes("T")
            ? new Date(filters.dateFrom).toISOString()
            : new Date(`${filters.dateFrom}T00:00:00.000Z`).toISOString();
        }
        if (filters.dateTo) {
          query.createdAt.$lte = filters.dateTo.includes("T")
            ? new Date(filters.dateTo).toISOString()
            : new Date(`${filters.dateTo}T23:59:59.999Z`).toISOString();
        }
      }
      if (filters?.search && filters.search.trim()) {
        const regex = { $regex: filters.search.trim(), $options: "i" };
        query.$or = [
          { firstName: regex },
          { lastName: regex },
          { workEmail: regex },
          { company: regex },
          { phone: regex },
          { projectType: regex },
          { message: regex },
        ];
      }

      const docs = await db.collection("inquiries").find(query).toArray();
      items = docs.map((doc: any) => {
        const { _id, ...rest } = doc;
        return rest as ContactInquiry;
      });
      if (
        !filters?.search &&
        !filters?.status &&
        !filters?.updatesConsent &&
        !filters?.dateFrom &&
        !filters?.dateTo
      ) {
        memoryInquiriesCache = sortInMemory(items);
      }
      return sortInMemory(items);
    }
  } catch {
    // Silent fallback
  }

  items = [...memoryInquiriesCache];
  if (filters?.status && ["new", "read", "replied"].includes(filters.status)) {
    items = items.filter((i) => i.status === filters.status);
  }
  if (filters?.updatesConsent) {
    items = items.filter((i) => i.updatesConsent);
  }
  if (filters?.dateFrom) {
    const fromTs = filters.dateFrom.includes("T")
      ? new Date(filters.dateFrom).getTime()
      : new Date(`${filters.dateFrom}T00:00:00.000Z`).getTime();
    items = items.filter((i) => new Date(i.createdAt).getTime() >= fromTs);
  }
  if (filters?.dateTo) {
    const toTs = filters.dateTo.includes("T")
      ? new Date(filters.dateTo).getTime()
      : new Date(`${filters.dateTo}T23:59:59.999Z`).getTime();
    items = items.filter((i) => new Date(i.createdAt).getTime() <= toTs);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (i) =>
        `${i.firstName} ${i.lastName}`.toLowerCase().includes(q) ||
        i.workEmail.toLowerCase().includes(q) ||
        (i.company || "").toLowerCase().includes(q) ||
        (i.phone || "").toLowerCase().includes(q) ||
        i.projectType.toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
    );
  }
  return sortInMemory(items);
}

export async function saveContactInquiry(
  input: Omit<ContactInquiry, "id" | "status" | "createdAt" | "updatedAt">
): Promise<ContactInquiry> {
  const now = new Date().toISOString();
  const inquiry: ContactInquiry = {
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    workEmail: input.workEmail.trim().toLowerCase(),
    company: input.company?.trim() || "",
    phone: input.phone?.trim() || "",
    projectType: input.projectType || "Website redesign",
    howDidYouHear: input.howDidYouHear?.trim() || "",
    message: input.message?.trim() || "",
    updatesConsent: Boolean(input.updatesConsent),
    status: "new",
    createdAt: now,
    updatedAt: now,
  };

  memoryInquiriesCache = [inquiry, ...memoryInquiriesCache];

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("inquiries").insertOne({ ...inquiry });
    }
  } catch {
    // Silent fallback
  }

  return inquiry;
}

export async function updateContactInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<ContactInquiry | null> {
  const now = new Date().toISOString();
  let updatedItem: ContactInquiry | null = null;

  memoryInquiriesCache = memoryInquiriesCache.map((item) => {
    if (item.id === id) {
      updatedItem = { ...item, status, updatedAt: now };
      return updatedItem;
    }
    return item;
  });

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("inquiries")
        .updateOne({ id }, { $set: { status, updatedAt: now } });
      const doc = await db.collection("inquiries").findOne({ id });
      if (doc) {
        const { _id, ...rest } = doc as any;
        updatedItem = rest as ContactInquiry;
      }
    }
  } catch {
    // Silent fallback
  }

  return updatedItem;
}

export async function deleteContactInquiry(id: string): Promise<boolean> {
  memoryInquiriesCache = memoryInquiriesCache.filter((item) => item.id !== id);
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("inquiries").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  return true;
}

export async function markThreadInquiriesRead(workEmail: string): Promise<boolean> {
  const normalized = workEmail.trim().toLowerCase();
  const now = new Date().toISOString();
  memoryInquiriesCache = memoryInquiriesCache.map((item) =>
    item.workEmail.toLowerCase() === normalized && item.status === "new"
      ? { ...item, status: "read", updatedAt: now }
      : item
  );
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("inquiries")
        .updateMany(
          { workEmail: normalized, status: "new" },
          { $set: { status: "read", updatedAt: now } }
        );
    }
  } catch {
    // Silent fallback
  }
  return true;
}

export async function markThreadInquiriesUnread(workEmail: string): Promise<boolean> {
  const normalized = workEmail.trim().toLowerCase();
  const now = new Date().toISOString();

  // Mark the latest inquiry in this thread as "new" so the thread shows unread
  const threadItems = memoryInquiriesCache
    .filter((i) => i.workEmail.toLowerCase() === normalized)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const latestId = threadItems[0]?.id;
  if (latestId) {
    memoryInquiriesCache = memoryInquiriesCache.map((item) =>
      item.id === latestId ? { ...item, status: "new", updatedAt: now } : item
    );
  }

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const latestDoc = await db
        .collection("inquiries")
        .find({ workEmail: normalized })
        .sort({ createdAt: -1 })
        .limit(1)
        .toArray();
      if (latestDoc[0]?.id) {
        await db
          .collection("inquiries")
          .updateOne({ id: latestDoc[0].id }, { $set: { status: "new", updatedAt: now } });
      }
    }
  } catch {
    // Silent fallback
  }
  return true;
}

export async function markThreadNotReplied(workEmail: string): Promise<boolean> {
  const normalized = workEmail.trim().toLowerCase();
  const now = new Date().toISOString();
  memoryInquiriesCache = memoryInquiriesCache.map((item) =>
    item.workEmail.toLowerCase() === normalized && item.status === "replied"
      ? { ...item, status: "read", updatedAt: now }
      : item
  );
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("inquiries")
        .updateMany(
          { workEmail: normalized, status: "replied" },
          { $set: { status: "read", updatedAt: now } }
        );
    }
  } catch {
    // Silent fallback
  }
  return true;
}

export async function deleteThreadInquiries(workEmail: string): Promise<boolean> {
  const normalized = workEmail.trim().toLowerCase();
  memoryInquiriesCache = memoryInquiriesCache.filter(
    (item) => item.workEmail.toLowerCase() !== normalized
  );
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("inquiries").deleteMany({ workEmail: normalized });
    }
  } catch {
    // Silent fallback
  }
  return true;
}

/* =========================================================================
   13. TEMPLATES, DELIVERY LOGS & COMMUNICATION SETTINGS
   ========================================================================= */
let memoryTemplatesCache: UpdateTemplate[] = [
  {
    id: "tpl-welcome-reply",
    name: "Project Discovery Reply",
    channel: "email",
    subject: "Re: {{projectType}} Inquiry for {{company}} — Gravity Studios",
    body: "Hi {{firstName}},\n\nThank you for reaching out to {{studioName}} regarding {{projectType}} for {{company}}.\n\nWe received your details ({{email}} / {{phone}}) and would love to schedule a quick discovery call this week.\n\nBest regards,\n{{studioName}}",
    createdAt: new Date().toISOString(),
  },
  {
    id: "tpl-whatsapp-intro",
    name: "WhatsApp Quick Intro",
    channel: "whatsapp",
    subject: "",
    body: "Hi {{firstName}}! Thanks for contacting {{studioName}} about {{projectType}} for {{company}}. Let us know a good time to connect on {{phone}}.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "tpl-new-project",
    name: "New Studio Project Launch",
    channel: "both",
    subject: "New 3D WebGL Case Study from {{studioName}}",
    body: "Hi {{name}},\n\nWe just launched a new interactive 3D WebGL experience at {{studioName}} and thought {{company}} would enjoy exploring it.\n\nLet us know if you'd like to discuss {{projectType}}!\n\nBest,\n{{studioName}}",
    createdAt: new Date().toISOString(),
  },
  {
    id: "tpl-follow-up",
    name: "Friendly Follow-Up",
    channel: "both",
    subject: "Following up on {{projectType}} — {{company}}",
    body: "Hi {{firstName}} {{lastName}},\n\nJust following up on your {{projectType}} inquiry for {{company}}. Reply here or reach us anytime if you'd like an estimate.\n\nWarm regards,\n{{studioName}}",
    createdAt: new Date().toISOString(),
  },
];

export async function getUpdateTemplates(): Promise<UpdateTemplate[]> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const docs = await db
        .collection("inquiry_templates")
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      if (docs.length > 0) {
        memoryTemplatesCache = docs.map((d: any) => {
          const { _id, ...rest } = d;
          return rest as UpdateTemplate;
        });
      }
      return memoryTemplatesCache;
    }
  } catch {
    // Silent fallback
  }
  return memoryTemplatesCache;
}

export async function saveUpdateTemplate(
  tpl: Partial<UpdateTemplate> & { name: string; body: string }
): Promise<UpdateTemplate> {
  const now = new Date().toISOString();
  const id = tpl.id || `tpl-${Date.now()}`;
  const item: UpdateTemplate = {
    id,
    name: tpl.name.trim(),
    channel: tpl.channel || "both",
    subject: (tpl.subject || "").trim(),
    body: tpl.body.trim(),
    createdAt: tpl.createdAt || now,
    updatedAt: now,
  };

  const exists = memoryTemplatesCache.some((t) => t.id === id);
  memoryTemplatesCache = exists
    ? memoryTemplatesCache.map((t) => (t.id === id ? item : t))
    : [item, ...memoryTemplatesCache];

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("inquiry_templates")
        .updateOne({ id }, { $set: item }, { upsert: true });
    }
  } catch {
    // Silent fallback
  }
  return item;
}

export async function deleteUpdateTemplate(id: string): Promise<boolean> {
  memoryTemplatesCache = memoryTemplatesCache.filter((t) => t.id !== id);
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("inquiry_templates").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  return true;
}

const DEFAULT_COMM_SETTINGS: CommunicationSettings = {
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === "true",
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  fromName: process.env.SMTP_FROM_NAME || "Gravity Studios",
  fromEmail: process.env.SMTP_FROM_EMAIL || "",
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
};

let memoryCommSettings: CommunicationSettings = { ...DEFAULT_COMM_SETTINGS };

export async function getCommunicationSettings(): Promise<CommunicationSettings> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const doc = await db
        .collection("communication_settings")
        .findOne({ id: SINGLETON_ID });
      if (doc) {
        const { _id, id, ...rest } = doc as any;
        memoryCommSettings = {
          ...DEFAULT_COMM_SETTINGS,
          ...rest,
          smtpHost: rest.smtpHost || DEFAULT_COMM_SETTINGS.smtpHost,
          smtpPort: rest.smtpPort || DEFAULT_COMM_SETTINGS.smtpPort,
          smtpUser: rest.smtpUser || DEFAULT_COMM_SETTINGS.smtpUser,
          smtpPass: rest.smtpPass || DEFAULT_COMM_SETTINGS.smtpPass,
          fromName: rest.fromName || DEFAULT_COMM_SETTINGS.fromName,
          fromEmail: rest.fromEmail || DEFAULT_COMM_SETTINGS.fromEmail,
        };
        return memoryCommSettings;
      }
    }
  } catch {
    // Silent fallback
  }
  return memoryCommSettings;
}

export async function saveCommunicationSettings(
  updates: Partial<CommunicationSettings>
): Promise<CommunicationSettings> {
  const current = await getCommunicationSettings();
  const updated: CommunicationSettings = {
    ...current,
    ...updates,
    smtpPort: Number(updates.smtpPort ?? current.smtpPort) || 587,
    updatedAt: new Date().toISOString(),
  };
  memoryCommSettings = updated;

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("communication_settings")
        .updateOne(
          { id: SINGLETON_ID },
          { $set: { id: SINGLETON_ID, ...updated } },
          { upsert: true }
        );
    }
  } catch {
    // Silent fallback
  }
  invalidateCachePrefix("cms:profile");
  return updated;
}

let memoryDeliveryLogs: UpdateDeliveryLog[] = [];

export async function getUpdateDeliveryLogs(
  recipientEmail?: string
): Promise<UpdateDeliveryLog[]> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const query = recipientEmail
        ? { recipientEmail: recipientEmail.trim().toLowerCase() }
        : {};
      const docs = await db
        .collection("update_logs")
        .find(query)
        .sort({ sentAt: -1 })
        .toArray();
      const items = docs.map((d: any) => {
        const { _id, ...rest } = d;
        return rest as UpdateDeliveryLog;
      });
      if (!recipientEmail) memoryDeliveryLogs = items;
      return items;
    }
  } catch {
    // Silent fallback
  }
  const list = [...memoryDeliveryLogs].sort(
    (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
  );
  return recipientEmail
    ? list.filter((l) => l.recipientEmail === recipientEmail.trim().toLowerCase())
    : list;
}

export async function saveUpdateDeliveryLog(
  log: Omit<UpdateDeliveryLog, "id" | "sentAt">
): Promise<UpdateDeliveryLog> {
  const entry: UpdateDeliveryLog = {
    ...log,
    recipientEmail: log.recipientEmail.trim().toLowerCase(),
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sentAt: new Date().toISOString(),
  };
  memoryDeliveryLogs = [entry, ...memoryDeliveryLogs];

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("update_logs").insertOne({ ...entry });
    }
  } catch {
    // Silent fallback
  }
  return entry;
}

/* =========================================================================
   DATABASE CONFIG & WIPE
   ========================================================================= */
export async function getDatabaseConfig(): Promise<DatabaseConfig> {
  const { isConnected } = await connectToDatabase();
  return {
    provider: "mongodb",
    mongodbUri: process.env.MONGODB_URI || "",
    mongodbDatabase: process.env.MONGODB_DB || "gravity_studio_localDB",
    isConnected,
    lastSyncedAt: new Date().toISOString(),
  };
}

export async function saveDatabaseConfig(dbConfig: Partial<DatabaseConfig>): Promise<DatabaseConfig> {
  return {
    provider: "mongodb",
    mongodbUri: dbConfig.mongodbUri || process.env.MONGODB_URI || "",
    mongodbDatabase: dbConfig.mongodbDatabase || process.env.MONGODB_DB || "gravity_studio_localDB",
    isConnected: true,
    lastSyncedAt: new Date().toISOString(),
  };
}

export async function resetCMSStore(): Promise<CMSFullStore> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await Promise.all(
        CMS_COLLECTIONS.map((colName) => db.collection(colName).deleteMany({}))
      );
    }
  } catch {
    // Silent fallback
  }

  memoryStoreCache = { ...EMPTY_CMS_STORE };
  invalidateAllCache();
  return memoryStoreCache;
}

/**
 * Seed MongoDB collections with default Navbar, Footer (Socials + Legal Notice, Privacy Policy,
 * Terms & Conditions), all 7 Pages (Home, Industries, Services, Studio, Projects, Contact, News),
 * 1-1 sample entries for Project & Blog, plus SEO/GEO/Tracking defaults.
 */
export async function seedCMSDatabase(options?: {
  overwrite?: boolean;
}): Promise<{ success: boolean; seededCollections: string[]; message: string }> {
  const overwrite = Boolean(options?.overwrite);
  const seededCollections: string[] = [];

  try {
    const { db, isConnected } = await connectToDatabase();
    if (!isConnected || !db) {
      return {
        success: false,
        seededCollections,
        message: "MongoDB is not connected.",
      };
    }

    const seedSingletonIfMissing = async (col: string, data: any) => {
      const existing = await db.collection(col).findOne({ id: SINGLETON_ID });
      if (!existing || overwrite) {
        await db
          .collection(col)
          .updateOne(
            { id: SINGLETON_ID },
            { $set: { ...data, id: SINGLETON_ID, updatedAt: new Date().toISOString() } },
            { upsert: true }
          );
        seededCollections.push(col);
      }
    };

    await seedSingletonIfMissing("geo", DEFAULT_CMS_STORE.geo);
    await seedSingletonIfMissing("tracking", DEFAULT_CMS_STORE.tracking);

    // Pages collection (home, industries, projects, services, contact, studio, news)
    for (const [slug, pageData] of Object.entries(DEFAULT_CMS_STORE.pages)) {
      const existing = (await db.collection("pages").findOne({ slug })) as any;
      if (!existing || overwrite) {
        await db
          .collection("pages")
          .updateOne(
            { slug },
            { $set: { ...(pageData as Record<string, any>), slug, updatedAt: new Date().toISOString() } },
            { upsert: true }
          );
        if (!seededCollections.includes("pages")) seededCollections.push("pages");
      } else if (Array.isArray(existing.sections) && Array.isArray((pageData as any).sections)) {
        // Merge missing nested arrays (sectors, items, pillars, team, milestones) into existing sections
        let changed = false;
        const mergedSections = existing.sections.map((sec: any) => {
          const defSec = (pageData as any).sections.find((d: any) => d.id === sec.id);
          if (!defSec) return sec;
          const nextSec = { ...sec };
          for (const key of ["sectors", "items", "pillars", "team", "milestones"]) {
            if (Array.isArray(defSec[key]) && (!Array.isArray(sec[key]) || sec[key].length === 0)) {
              nextSec[key] = defSec[key];
              changed = true;
            }
          }
          return nextSec;
        });
        if (changed) {
          await db
            .collection("pages")
            .updateOne({ slug }, { $set: { sections: mergedSections, updatedAt: new Date().toISOString() } });
          if (!seededCollections.includes("pages")) seededCollections.push("pages");
        }
      }
    }

    // SEO collection
    for (const [slug, seoData] of Object.entries(DEFAULT_CMS_STORE.seo)) {
      const existing = await db.collection("seo").findOne({ slug });
      if (!existing || overwrite) {
        await db
          .collection("seo")
          .updateOne(
            { slug },
            { $set: { ...(seoData as Record<string, any>), slug, updatedAt: new Date().toISOString() } },
            { upsert: true }
          );
        if (!seededCollections.includes("seo")) seededCollections.push("seo");
      }
    }

    // Projects (at least 1 sample entry)
    const projCount = await db.collection("projects").countDocuments();
    if (projCount === 0 || overwrite) {
      for (const proj of DEFAULT_CMS_STORE.projects) {
        await db
          .collection("projects")
          .updateOne({ slug: proj.slug }, { $set: proj }, { upsert: true });
      }
      seededCollections.push("projects");
    }

    // Blogs (at least 1 sample entry)
    const blogCount = await db.collection("blogs").countDocuments();
    if (blogCount === 0 || overwrite) {
      for (const blog of DEFAULT_CMS_STORE.blogs) {
        await db
          .collection("blogs")
          .updateOne({ slug: blog.slug }, { $set: blog }, { upsert: true });
      }
      seededCollections.push("blogs");
    }

    // Also ensure update templates & RBAC roles/users are initialized
    await getUpdateTemplates();

    return {
      success: true,
      seededCollections,
      message:
        seededCollections.length > 0
          ? `Seeded: ${seededCollections.join(", ")}`
          : "All CMS collections already contain data.",
    };
  } catch (err) {
    return {
      success: false,
      seededCollections,
      message: (err as Error).message,
    };
  }
}

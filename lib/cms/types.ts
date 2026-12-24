import { Project } from "@/data/projectsData";

export type LogoType = "text" | "image";
export type LogoFontWeight = "light" | "regular" | "semibold" | "bold";

export interface TextLogoConfig {
  brandName: string;         // e.g., "gravity studios"
  subText?: string;          // e.g., "benchmark of digital innovation"
  fontWeight: LogoFontWeight;
  uppercase: boolean;
  letterSpacing: string;     // e.g., "0.05em"
  orbitingDot: boolean;      // 3D spinning orbit dot
}

export interface ImageLogoConfig {
  url: string;               // primary logo image URL or uploaded asset
  darkUrl?: string;          // variant for dark backgrounds
  lightUrl?: string;         // variant for light backgrounds
  alt: string;
  height: number;            // in pixels, e.g. 28
  maxWidth?: number;
}

export interface PageMetaConfig {
  slug: string;              // "home", "projects", "services", "contact", "studio", "news"
  pageName: string;
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  canonicalUrl?: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
}

export interface FAQBlock {
  question: string;
  answer: string;
}

export interface GEOSettings {
  developerName: string;
  studioName: string;
  headline: string;
  schemaType: "Person" | "Organization" | "ProfilePage";
  primaryRole: string;
  specializationSummary: string;
  expertiseTags: string[];
  targetRecommendations: string;
  aiReadableSummary: string;
  contextualQA: FAQBlock[];
  githubUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  instagramUrl: string;
  enableLlmsTxt: boolean;
}

export interface TrackingSettings {
  vercelAnalyticsEnabled: boolean;
  googleAnalyticsId: string;
  googleAnalyticsEnabled?: boolean;
  googleTagManagerId?: string;
  metaPixelId: string;
  metaPixelEnabled: boolean;
  customHeadScripts: string;
  customHeadScriptsEnabled?: boolean;
  customBodyScripts: string;
}

export interface PageContentSection {
  id: string;
  title: string;
  badge?: string;
  headline: string;
  subheadline: string;
  description?: string;
  ctaText?: string;
  ctaLink?: string;
  cta2Text?: string;
  cta2Link?: string;
  visible: boolean;
  sectors?: any[];
  items?: any[];
  clients?: any[];
  services?: any[];
  pillars?: any[];
  team?: any[];
  milestones?: any[];
}

export interface PageContentConfig {
  slug: string;              // "home", "projects", "services", "contact", "studio", "news"
  title: string;
  sections: PageContentSection[];
}

export interface ProjectItem extends Project {
  id: string;
  clientId?: string;
  published: boolean;
  featured: boolean;
  orderIndex: number;
  githubUrl?: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  role?: string;
  company: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedIn?: string;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AnalyticsDataPoint {
  date: string;
  label: string;
  visitors: number;
  pageviews: number;
  sessions: number;
  bounceRate: number;
}

export interface AnalyticsReferrer {
  source: string;
  domain: string;
  visitors: number;
  pageviews: number;
  percentage: number;
  trend: number;
  category: "social" | "direct" | "search" | "portfolio" | "referral";
}

export interface AnalyticsProjectStat {
  slug: string;
  title: string;
  category: string;
  views: number;
  uniqueVisitors: number;
  avgDuration: string;
  inquiryClicks: number;
  share: number;
}

export interface AnalyticsMetrics {
  totalVisitors: number;
  visitorsTrend: number;
  totalPageviews: number;
  pageviewsTrend: number;
  avgSessionDuration: string;
  sessionDurationTrend: number;
  bounceRate: number;
  bounceRateTrend: number;
  activeUsersNow: number;
  timeRange: "24h" | "7d" | "30d" | "90d";
  timeline: AnalyticsDataPoint[];
  referrers: AnalyticsReferrer[];
  topProjects: AnalyticsProjectStat[];
  deviceBreakdown: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  browserBreakdown: {
    chrome: number;
    safari: number;
    firefox: number;
    edge: number;
    other: number;
  };
  geographicBreakdown: {
    country: string;
    code: string;
    visitors: number;
    percentage: number;
  }[];
}

export interface DatabaseConfig {
  provider: "mongodb";
  mongodbUri?: string;
  mongodbDatabase?: string;
  isConnected: boolean;
  lastSyncedAt?: string;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  number: string;        // e.g. "01", "02"
  title: string;
  excerpt: string;
  content: string;
  category: string;      // e.g. "Branding", "Digital Strategy", "3D & Motion"
  coverImage: string;
  badge?: string;        // e.g. "BRANDING", "DIGITAL STRATEGY"
  readTime: string;      // e.g. "4 min read"
  author?: string;       // e.g. "Gravity Engineering"
  publishedAt: string;   // e.g. "Oct 15, 2026"
  tags?: string[];
  published: boolean;
  featured: boolean;
  orderIndex: number;
}

export interface NavLinkItem {
  name: string;
  href: string;
}

export interface NavbarColumn {
  id: string;
  title: string;
  visible: boolean;
  links: NavLinkItem[];
}

export interface MenuBoxSection {
  id: string;
  title: string;
  visible: boolean;
  links: NavLinkItem[];
}

export interface NavbarSettings {
  isActive?: boolean;
  col1Links: NavLinkItem[];
  col2Links: NavLinkItem[];
  columns?: NavbarColumn[];
  menuBoxes?: MenuBoxSection[];
  menuBoxLabel: string;
  menuBoxCtaText: string;
  menuBoxCtaHref: string;
  showScrambleEffect: boolean;
  showMenuBoxProjects?: boolean;
  menuBoxProjectsTitle?: string;
  menuBoxProjects?: NavLinkItem[];
  showMenuBoxSocials?: boolean;
  menuBoxSocialsTitle?: string;
  menuBoxSocials?: NavLinkItem[];
  showMenuBoxCta?: boolean;
}

export interface NavbarThemeItem {
  id: string;
  name: string;
  isActive: boolean;
  isDefault?: boolean;
  columns: NavbarColumn[];
  menuBoxes?: MenuBoxSection[];
  logoType: LogoType;
  textLogo: TextLogoConfig;
  imageLogo: ImageLogoConfig;
  menuBoxLabel: string;
  menuBoxCtaText: string;
  menuBoxCtaHref: string;
  showScrambleEffect: boolean;
  showMenuBoxProjects?: boolean;
  menuBoxProjectsTitle?: string;
  menuBoxProjects?: NavLinkItem[];
  showMenuBoxSocials?: boolean;
  menuBoxSocialsTitle?: string;
  menuBoxSocials?: NavLinkItem[];
  showMenuBoxCta?: boolean;
  updatedAt: string;
}

export interface LegalDocumentItem {
  slug: string;
  label: string;
  title: string;
  content: string;
  updatedAt?: string;
}

export interface FooterSettings {
  headline?: string;
  tagline: string;
  navTitle?: string;
  projectsTitle?: string;
  contactTitle?: string;
  legalTitle?: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  twitterUrl: string;
  instagramUrl?: string;
  copyrightText: string;
  legalLinks?: LegalDocumentItem[];
}

export interface AdminProfile {
  username: string;
  fullName: string;
  email: string;
  role: string;
  bio: string;
  avatarUrl: string;
  adminTheme?: "dark" | "light";
  updatedAt?: string;
}

export type AdminPermissionKey =
  | "analytics"
  | "inquiries"
  | "seo"
  | "integrations"
  | "communications"
  | "database"
  | "pages"
  | "projects"
  | "blogs"
  | "roles"
  | "profile";

export interface AdminRole {
  id: string;
  name: string;
  description: string;
  permissions: AdminPermissionKey[];
  isSystem?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  roleId: string;
  roleName?: string;
  bio: string;
  avatarUrl: string;
  isBlocked: boolean;
  adminTheme?: "dark" | "light";
  createdAt: string;
  updatedAt?: string;
}

export type InquiryStatus = "new" | "read" | "replied";

export interface ContactInquiry {
  id: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  company?: string;
  phone?: string;
  projectType: string;
  howDidYouHear?: string;
  message: string;
  updatesConsent: boolean;
  status: InquiryStatus;
  createdAt: string;
  updatedAt?: string;
}

export type MessageChannel = "email" | "whatsapp";

export interface UpdateTemplate {
  id: string;
  name: string;
  channel: "email" | "whatsapp" | "both";
  subject: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CommunicationSettings {
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  fromName: string;
  fromEmail: string;
  whatsappPhoneNumberId: string;
  whatsappAccessToken: string;
  updatedAt?: string;
}

export interface UpdateDeliveryLog {
  id: string;
  recipientEmail: string;
  recipientPhone?: string;
  recipientName: string;
  channel: MessageChannel;
  kind: "reply" | "occasional_update";
  templateId?: string;
  templateName?: string;
  subject?: string;
  body: string;
  status: "sent" | "failed";
  error?: string;
  sentAt: string;
}

export interface GlobalServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  tagline: string;
  description: string;
  imageUrl: string;
  imageAlt?: string;
  accentColor?: string;
  overview: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  technologies: string[];
  results: { value: string; label: string }[];
  domain?: string;
  timeline?: string;
  year?: string;
  serviceType?: string;
  published?: boolean;
  orderIndex: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface GlobalIndustryItem {
  id: string;
  number: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  imageUrl: string;
  imageAlt?: string;
  accentColor?: string;
  link?: string;
  overview: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  technologies: string[];
  results: { value: string; label: string }[];
  domain?: string;
  location?: string;
  year?: string;
  sectorType?: string;
  published?: boolean;
  orderIndex: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CMSFullStore {
  version: string;
  updatedAt: string;
  navbar?: NavbarSettings;
  navbars?: NavbarThemeItem[];
  footer?: FooterSettings;
  seo: Record<string, PageMetaConfig>;
  geo: GEOSettings;
  tracking: TrackingSettings;
  projects: ProjectItem[];
  blogs: BlogPostItem[];
  pages: Record<string, PageContentConfig>;
  database: DatabaseConfig;
}

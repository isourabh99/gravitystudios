"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronRight, ExternalLink, Save } from "lucide-react";
import { BlogPostItem } from "@/lib/cms/types";
import { saveBlogPostAction } from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useStudioToast } from "@/components/ui/StudioToast";

interface BlogEditorClientProps {
  mode: "create" | "edit";
  initialBlog?: BlogPostItem;
  nextNumber?: string;
  nextOrderIndex?: number;
  accentColor?: string;
}

const BLOG_CATEGORIES = [
  "WebGL & 3D",
  "Engineering",
  "Design Systems",
  "AI & Automation",
  "Branding",
  "Architecture",
];

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function BlogEditorClient({
  mode,
  initialBlog,
  nextNumber = "01",
  nextOrderIndex = 0,
  accentColor = "#ED3327",
}: BlogEditorClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const [isPending, startTransition] = useTransition();
  const [slugTouched, setSlugTouched] = useState(mode === "edit");

  const [blog, setBlog] = useState<BlogPostItem>(() => {
    if (initialBlog) return initialBlog;
    return {
      id: `blog-${Date.now()}`,
      slug: "",
      number: nextNumber,
      title: "",
      excerpt: "",
      content: "",
      category: "Engineering",
      coverImage: "",
      badge: "INSIGHT",
      readTime: "5 min read",
      publishedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      published: true,
      featured: false,
      orderIndex: nextOrderIndex,
    };
  });

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const handleTitleChange = (val: string) => {
    setBlog((prev) => ({
      ...prev,
      title: val,
      slug: !slugTouched ? slugifyTitle(val) : prev.slug,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug = blog.slug.trim() || slugifyTitle(blog.title);
    if (!blog.title.trim() || !finalSlug) {
      showToast({ type: "error", message: "Blog Title & Slug are required." });
      return;
    }

    startTransition(async () => {
      try {
        const res = await saveBlogPostAction({
          ...blog,
          slug: finalSlug,
          badge: blog.badge || blog.category.toUpperCase(),
        });
        if (res.success && res.data) {
          showToast({ type: "success", message: `Blog "${res.data.title}" saved!` });
          router.push("/admin/blogs");
          router.refresh();
        } else {
          showToast({ type: "error", message: res.error || "Failed to save blog." });
        }
      } catch (err: unknown) {
        showToast({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to save blog.",
        });
      }
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16">
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-4 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Global Content</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span>Blogs</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>
              {mode === "create" ? "New" : blog.number}
            </span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={mode === "create" ? "Add New Blog" : `Edit: ${blog.title}`} />
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {mode === "edit" && blog.slug && (
            <Button
              type="button"
              size="sm"
              variant={isLight ? "outline" : "ghost"}
              onClick={() => window.open(`/blogs/${blog.slug}`, "_blank")}
              className="!px-2.5 sm:!px-3.5 !py-1.5 text-[11px] whitespace-nowrap"
            >
              <span className="hidden sm:inline">Live View</span>
              <ExternalLink className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "ghost"}
            onClick={() => router.push("/admin/blogs")}
            className="!px-3 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Button>
          <Button
            type="submit"
            size="sm"
            variant={isLight ? "outline" : "white"}
            disabled={isPending}
            className="!px-3.5 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isPending ? "Saving..." : "Save Blog"}</span>
          </Button>
        </div>
      </div>

      {/* 01 // ARTICLE IDENTITY */}
      <div className={`p-5 border space-y-5 ${cardCls}`}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ED3327]">
            01 // ARTICLE IDENTITY &amp; METADATA
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={blog.published !== false}
              onChange={(e) => setBlog({ ...blog, published: e.target.checked })}
              className="sr-only"
            />
            <span
              className={`w-4 h-4 flex items-center justify-center border transition-colors ${
                blog.published !== false
                  ? "bg-[#ED3327] border-[#ED3327] text-white"
                  : isLight
                  ? "border-neutral-300 bg-white"
                  : "border-neutral-700 bg-black"
              }`}
            >
              {blog.published !== false && <Check className="w-3 h-3" />}
            </span>
            <span className={`text-xs font-mono ${textHeading}`}>Published on Website</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CustomInputField
            label="Blog Title"
            name="title"
            placeholder="e.g. Engineering 60FPS WebGL Flagships"
            value={blog.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            isDark={!isLight}
          />
          <CustomInputField
            label="Slug (Auto-Generated)"
            name="slug"
            placeholder="e.g. engineering-60fps-webgl-flagships"
            value={blog.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setBlog({ ...blog, slug: e.target.value });
            }}
            isDark={!isLight}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CustomSelect
            label="Category"
            options={BLOG_CATEGORIES}
            value={blog.category}
            onChange={(val) => setBlog({ ...blog, category: val })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Read Time"
            name="readTime"
            placeholder="e.g. 5 min read"
            value={blog.readTime}
            onChange={(e) => setBlog({ ...blog, readTime: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Published Date"
            name="publishedAt"
            placeholder="e.g. Dec 24, 2026"
            value={blog.publishedAt}
            onChange={(e) => setBlog({ ...blog, publishedAt: e.target.value })}
            isDark={!isLight}
          />
        </div>
      </div>

      {/* 02 // COVER IMAGE */}
      <div className={`p-5 border space-y-4 ${cardCls}`}>
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ED3327]">
          02 // COVER IMAGE
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <StudioFileUpload
            variant="dropzone"
            label="Upload Cover Image"
            hint="PNG, JPG, WEBP"
            recommendedDimensions="1600 × 1000 px (16:10)"
            maxSizeLabel="Max 2 MB"
            previewAspect="16/10"
            mediaType="image"
            value={blog.coverImage}
            onChange={(url) => setBlog({ ...blog, coverImage: url })}
            onClear={() => setBlog({ ...blog, coverImage: "" })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Or Cover Image URL"
            name="coverImage"
            placeholder="https://... or /blogs/cover.png"
            value={blog.coverImage}
            onChange={(e) => setBlog({ ...blog, coverImage: e.target.value })}
            isDark={!isLight}
          />
        </div>
      </div>

      {/* 03 // ARTICLE CONTENT */}
      <div className={`p-5 border space-y-4 ${cardCls}`}>
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ED3327]">
          03 // EXCERPT &amp; FULL CONTENT
        </span>
        <CustomInputField
          label="Short Excerpt"
          name="excerpt"
          type="textarea"
          rows={2}
          placeholder="Concise summary shown on homepage and /blogs listing..."
          value={blog.excerpt}
          onChange={(e) => setBlog({ ...blog, excerpt: e.target.value })}
          isDark={!isLight}
        />
        <CustomInputField
          label="Full Article Content"
          name="content"
          type="textarea"
          rows={10}
          placeholder="Write your full article content here..."
          value={blog.content}
          onChange={(e) => setBlog({ ...blog, content: e.target.value })}
          isDark={!isLight}
        />
      </div>
    </form>
  );
}

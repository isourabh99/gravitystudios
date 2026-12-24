"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, ChevronRight, ExternalLink, Newspaper } from "lucide-react";
import { BlogPostItem } from "@/lib/cms/types";
import { deleteBlogPostAction } from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useConfirm, useStudioToast } from "@/components/ui/StudioToast";

interface BlogManagerClientProps {
  initialBlogs: BlogPostItem[];
  accentColor?: string;
}

export default function BlogManagerClient({
  initialBlogs,
  accentColor = "#ED3327",
}: BlogManagerClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const confirm = useConfirm();
  const [isPending, startTransition] = useTransition();

  const [blogs, setBlogs] = useState<BlogPostItem[]>(initialBlogs);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";
  const rowHover = isLight ? "hover:bg-neutral-50" : "hover:bg-[#111115]";

  const categories = ["All Categories", ...Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)))];

  const filtered = blogs.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q);
    const matchesCat = categoryFilter === "All Categories" || b.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleDelete = async (blog: BlogPostItem) => {
    const ok = await confirm({
      title: "Delete Blog Post",
      message: `Are you sure you want to delete "${blog.title}"? This action cannot be undone.`,
      confirmLabel: "Delete Post",
      cancelLabel: "Cancel",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteBlogPostAction(blog.slug);
      if (res.success) {
        setBlogs((prev) => prev.filter((b) => b.slug !== blog.slug));
        showToast({ type: "success", message: `Blog "${blog.title}" deleted.` });
        router.refresh();
      } else {
        showToast({ type: "error", message: res.error || "Failed to delete blog post." });
      }
    });
  };

  return (
    <div className="space-y-4 pb-10">
      {/* Compact Header matching Projects */}
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Global Content</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>Blogs</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={`Blogs & Articles (${blogs.length})`} />
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "ghost"}
            onClick={() => window.open("/blogs", "_blank")}
            className="!px-2.5 sm:!px-3.5 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <span className="hidden sm:inline">Live View</span>
            <ExternalLink className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            onClick={() => router.push("/admin/blogs/new")}
            className="!px-3 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add New Blog</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className={`p-3 border grid grid-cols-1 md:grid-cols-3 gap-3 ${cardCls}`}>
        <div className="md:col-span-2">
          <CustomInputField
            label="Search Blogs"
            name="search"
            placeholder="Title, slug, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            isDark={!isLight}
          />
        </div>
        <CustomSelect
          label="Category"
          options={categories}
          value={categoryFilter}
          onChange={setCategoryFilter}
          isDark={!isLight}
        />
      </div>

      {/* Table */}
      <div className={`border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono uppercase tracking-wider ${borderSep} ${textSub}`}>
                <th className="py-2.5 px-3 w-12">#</th>
                <th className="py-2.5 px-3">Article</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Category</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Published / Read Time</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${borderSep}`}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`py-10 px-4 text-center text-xs font-mono ${textSub}`}>
                    <div className="flex flex-col items-center gap-2">
                      <Newspaper className="w-6 h-6 opacity-40" />
                      <span>No blog posts found. Click &ldquo;Add New Blog&rdquo; to publish an article.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((blog, idx) => (
                  <tr key={blog.slug || idx} className={`transition-colors ${rowHover}`}>
                    <td className="py-2.5 px-3 text-xs font-mono font-bold text-[#ED3327]">
                      {blog.number || String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {blog.coverImage ? (
                          <img
                            src={blog.coverImage}
                            alt={blog.title}
                            className="w-10 h-7 object-cover border border-neutral-500/20 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-7 border border-neutral-500/20 bg-neutral-500/10 flex items-center justify-center shrink-0">
                            <Newspaper className="w-3.5 h-3.5 opacity-50" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className={`font-mg12-bold text-xs sm:text-sm truncate ${textHeading}`}>
                            {blog.title}
                          </div>
                          <div className={`text-[10px] font-mono truncate max-w-xs ${textSub}`}>
                            /blogs/{blog.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={`py-2.5 px-3 text-xs font-mono hidden sm:table-cell ${textSub}`}>
                      {blog.category}
                    </td>
                    <td className={`py-2.5 px-3 text-xs font-mono hidden md:table-cell ${textSub}`}>
                      {blog.publishedAt} · {blog.readTime}
                    </td>
                    <td className="py-2.5 px-3 hidden md:table-cell">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                          blog.published !== false
                            ? "border-emerald-500/40 text-emerald-500"
                            : "border-neutral-500/40 text-neutral-400"
                        }`}
                      >
                        {blog.published !== false ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <StudioActionButton
                          action="view"
                          href={`/blogs/${blog.slug}`}
                          target="_blank"
                          size="sm"
                          isDark={!isLight}
                          title="View Live Article"
                        />
                        <StudioActionButton
                          action="edit"
                          size="sm"
                          isDark={!isLight}
                          onClick={() => router.push(`/admin/blogs/${blog.slug}`)}
                          title="Edit Blog"
                        />
                        <StudioActionButton
                          action="delete"
                          size="sm"
                          isDark={!isLight}
                          disabled={isPending}
                          onClick={() => handleDelete(blog)}
                          title="Delete Blog"
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

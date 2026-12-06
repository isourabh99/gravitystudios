"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Check,
  CheckCircle2,
  Navigation,
} from "lucide-react";
import { NavbarThemeItem } from "@/lib/cms/types";
import {
  saveNavbarThemeAction,
  toggleNavbarActiveAction,
  setDefaultNavbarThemeAction,
  deleteNavbarThemeAction,
} from "@/app/admin/actions";
import Button from "@/components/ui/Button";
import DataTable, { DataTableColumn } from "@/components/ui/DataTable";
import ScrambleText from "@/components/ui/ScrambleText";
import GravityLogo from "@/components/logo/GravityLogo";
import StudioActionButton from "@/components/ui/StudioActionButton";
import { StudioBooleanSwitch } from "@/components/ui/StudioToggle";
import { useStudioToast } from "@/components/ui/StudioToast";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";

interface NavbarThemesListClientProps {
  initialThemes: NavbarThemeItem[];
  accentColor?: string;
}

export default function NavbarThemesListClient({
  initialThemes,
  accentColor = "#ED3327",
}: NavbarThemesListClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const [themes, setThemes] = useState<NavbarThemeItem[]>(initialThemes);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCreateNew = () => {
    const newId = `navbar-${Date.now()}`;
    const newTheme: NavbarThemeItem = {
      id: newId,
      name: `Navbar Theme ${themes.length + 1}`,
      isActive: false,
      columns: [
        {
          id: `col-${Date.now()}-1`,
          title: "Column 1",
          visible: true,
          links: [
            { name: "Projects", href: "/projects" },
            { name: "Studio", href: "/studio" },
          ],
        },
        {
          id: `col-${Date.now()}-2`,
          title: "Column 2",
          visible: true,
          links: [
            { name: "Blogs", href: "/blogs" },
            { name: "Contact", href: "/contact" },
          ],
        },
      ],
      menuBoxes: [
        {
          id: `menubox-${Date.now()}-1`,
          title: "MenuBox 1",
          visible: true,
          links: [
            { name: "Home", href: "/" },
            { name: "Projects", href: "/projects" },
            { name: "Services", href: "/services" },
          ],
        },
        {
          id: `menubox-${Date.now()}-2`,
          title: "MenuBox 2",
          visible: true,
          links: [
            { name: "Studio", href: "/studio" },
            { name: "Blogs", href: "/blogs" },
            { name: "Contact", href: "/contact" },
          ],
        },
      ],
      logoType: "text",
      textLogo: {
        brandName: "gravity studios",
        subText: "benchmark of digital innovation",
        fontWeight: "bold",
        uppercase: false,
        letterSpacing: "0.02em",
        orbitingDot: true,
      },
      imageLogo: {
        url: "/favicon.svg",
        darkUrl: "/favicon.svg",
        lightUrl: "/favicon.svg",
        alt: "Logo",
        height: 28,
        maxWidth: 180,
      },
      menuBoxLabel: "NAVIGATION",
      menuBoxCtaText: "Start a project",
      menuBoxCtaHref: "/contact",
      showScrambleEffect: true,
      updatedAt: new Date().toISOString(),
    };

    startTransition(async () => {
      const res = await saveNavbarThemeAction(newTheme);
      if (res.success && res.data) {
        setThemes((prev) => [...prev, res.data!]);
        router.push(`/admin/global/navbar/${res.data.id}`);
      }
    });
  };

  const handleToggleActive = (id: string, nextActive: boolean) => {
    startTransition(async () => {
      const res = await toggleNavbarActiveAction(id, nextActive);
      if (res.success) {
        setThemes((prev) =>
          prev.map((t) =>
            t.id === id
              ? { ...t, isActive: nextActive }
              : nextActive
              ? { ...t, isActive: false }
              : t
          )
        );
        showToast({
          type: "success",
          message:
            res.message ||
            (nextActive
              ? "Navbar activated on live website."
              : "Navbar deactivated."),
        });
      } else {
        showToast({
          type: "error",
          message: res.error || "Failed to update navbar active state.",
        });
      }
    });
  };

  const handleSetDefault = (id: string) => {
    startTransition(async () => {
      const res = await setDefaultNavbarThemeAction(id);
      if (res.success) {
        setThemes((prev) => prev.map((t) => ({ ...t, isDefault: t.id === id })));
        showToast({
          type: "success",
          message: res.message || "Default navbar theme updated.",
        });
      } else {
        showToast({
          type: "error",
          message: res.error || "Failed to set default theme.",
        });
      }
    });
  };

  const handleDelete = (id: string) => {
    const target = themes.find((t) => t.id === id);
    if (target?.isDefault) {
      showToast({
        type: "warning",
        message:
          "Default navbar cannot be deleted. Set another theme as default first.",
      });
      setConfirmDeleteId(null);
      return;
    }
    startTransition(async () => {
      const res = await deleteNavbarThemeAction(id);
      if (res.success) {
        setThemes((prev) => prev.filter((t) => t.id !== id));
        setConfirmDeleteId(null);
        showToast({
          type: "success",
          message: res.message || "Navbar theme deleted from MongoDB.",
        });
      } else {
        showToast({
          type: "error",
          message: res.error || "Cannot delete default navbar theme.",
        });
      }
    });
  };

  const renderThemeActions = (row: NavbarThemeItem) => (
    <div className="flex items-center gap-2">
      {!row.isDefault && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          shape="square"
          disabled={isPending}
          onClick={() => handleSetDefault(row.id)}
        >
          SET DEFAULT
        </Button>
      )}
      <StudioActionButton
        action="edit"
        isDark={!isLight}
        size="sm"
        onClick={() => router.push(`/admin/global/navbar/${row.id}`)}
        title="Edit Theme"
        ariaLabel="Edit Theme"
      />

      {row.isDefault ? (
        <span
          title="Default theme cannot be deleted"
          className="px-2 py-1 border border-blue-500/30 bg-blue-500/10 text-blue-500 font-mono text-[10px] font-bold"
        >
          DEFAULT
        </span>
      ) : confirmDeleteId === row.id ? (
        <div className="flex items-center gap-1.5 text-[10px] font-mono">
          <button
            type="button"
            onClick={() => handleDelete(row.id)}
            className="text-rose-600 font-bold hover:underline cursor-pointer"
          >
            CONFIRM
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="text-neutral-500 hover:text-black cursor-pointer"
          >
            CANCEL
          </button>
        </div>
      ) : (
        <StudioActionButton
          action="delete"
          isDark={!isLight}
          size="sm"
          onClick={() => setConfirmDeleteId(row.id)}
          title="Delete Theme"
          ariaLabel="Delete Theme"
        />
      )}
    </div>
  );

  const columns: DataTableColumn<NavbarThemeItem>[] = [
    {
      key: "name",
      header: "Theme Name",
      render: (row) => (
        <div className="space-y-0.5">
          <div className="font-bold text-neutral-900 text-sm font-mg12-bold">{row.name}</div>
          <div className="text-[10px] text-neutral-500">ID: {row.id}</div>
        </div>
      ),
    },
    {
      key: "columns",
      header: "Center Columns",
      render: (row) => {
        const visibleCount = (row.columns || []).filter((c) => c.visible !== false).length;
        return (
          <span>
            {visibleCount} / {(row.columns || []).length} visible
          </span>
        );
      },
    },
    {
      key: "logo",
      header: "Logo Engine",
      render: (row) => (
        <span className="text-[11px] font-mono uppercase text-neutral-700">
          {row.logoType === "image" ? "IMAGE LOGO" : "TEXT LOGO"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Website Status",
      render: (row) =>
        row.isActive ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 text-emerald-700 text-[10px] font-bold uppercase">
            <span className="w-1.5 h-1.5 bg-emerald-500 animate-pulse" />
            ACTIVE
          </span>
        ) : (
          <span className="px-2.5 py-1 bg-neutral-100 border border-neutral-300 text-neutral-500 text-[10px] uppercase">
            INACTIVE
          </span>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => renderThemeActions(row),
    },
  ];

  return (
    <div
      className={`space-y-5 select-none p-5 border ${
        isLight
          ? "bg-[#F9F9F7] text-neutral-900 border-neutral-200"
          : "bg-[#060608] text-neutral-100 border-neutral-800"
      }`}
    >
      {/* Header */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${
          isLight ? "border-neutral-200" : "border-neutral-800"
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-neutral-500 mb-1">
            <Navigation className="w-3.5 h-3.5 text-[#ED3327]" />
            <span>GLOBAL API: /api/global/navbars</span>
          </div>
          <h1
            className={`text-xl sm:text-2xl font-bold font-mg12-bold tracking-tight ${
              isLight ? "text-neutral-950" : "text-white"
            }`}
          >
            <ScrambleText text="Navbar Themes Manager" hoverColor={accentColor} />
          </h1>
        </div>

        <Button
          type="button"
          variant="white-green"
          disabled={isPending}
          onClick={handleCreateNew}
          className="!px-5 !py-2.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>NEW NAVBAR THEME</span>
        </Button>
      </div>

      {toast && (
        <div className="p-3.5 border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{toast}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="text-emerald-700 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Reusable DataTable (Default: Grid View, Grid icon first, Table icon second) */}
      <DataTable
        data={themes}
        columns={columns}
        keyExtractor={(row) => row.id}
        isLight={isLight}
        defaultView="grid"
        title="All Navbar Themes"
        subtitle={`${themes.length} theme(s) in MongoDB`}
        renderGridCard={(row) => (
          <div
            className={`p-4 border space-y-3 ${
              isLight
                ? "border-neutral-200 bg-white"
                : "border-neutral-800 bg-[#09090C]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h4
                  className={`font-mg12-bold font-bold truncate ${
                    isLight ? "text-neutral-950" : "text-white"
                  }`}
                >
                  {row.name}
                </h4>
                {row.isDefault && (
                  <span className="px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/30 text-blue-500 font-mono text-[9px] font-bold shrink-0">
                    DEFAULT
                  </span>
                )}
              </div>
              <StudioBooleanSwitch
                checked={Boolean(row.isActive)}
                onChange={(next) => handleToggleActive(row.id, next)}
                isDark={!isLight}
              />
            </div>

            {/* Dynamic Mini Preview of this Theme (Matches Live Website Navbar) */}
            <div className="bg-black text-white px-4 py-3 border border-neutral-800 flex items-center justify-between gap-4 overflow-hidden">
              <div className="shrink-0 flex items-center">
                {row.logoType === "image" && (row.imageLogo?.darkUrl || row.imageLogo?.url) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={row.imageLogo.darkUrl || row.imageLogo.url}
                    alt={row.imageLogo.alt || row.name}
                    className="h-4 object-contain"
                  />
                ) : (
                  <span
                    className={`font-mg12-bold text-xs tracking-wide text-white ${
                      row.textLogo?.uppercase ? "uppercase" : ""
                    }`}
                  >
                    {row.textLogo?.brandName || "gravity studios"}
                  </span>
                )}
              </div>

              <div className="flex items-start gap-5 text-[10px] font-mg12-regular text-neutral-300">
                {(row.columns || [])
                  .filter((c) => c.visible !== false)
                  .slice(0, 3)
                  .map((c) => (
                    <div key={c.id} className="flex flex-col gap-0.5">
                      {c.links.slice(0, 3).map((l, idx) => (
                        <span key={idx} className="truncate max-w-[64px]">
                          {l.name}
                        </span>
                      ))}
                    </div>
                  ))}
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="w-4 h-[1.5px] bg-white block" />
                <span className="w-4 h-[1.5px] bg-white block" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-neutral-100">
              <span className="text-[10px] font-mono text-neutral-500">
                {(row.columns || []).filter((c) => c.visible !== false).length} cols · {row.logoType}
              </span>
              {renderThemeActions(row)}
            </div>
          </div>
        )}
      />
    </div>
  );
}

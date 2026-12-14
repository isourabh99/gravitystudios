"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, Plus, ChevronRight } from "lucide-react";
import { ClientRecord, ProjectItem } from "@/lib/cms/types";
import { ClientTestimonialRecord, deleteClientAction } from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useConfirm, useStudioToast } from "@/components/ui/StudioToast";

interface ClientsManagerClientProps {
  initialClients: ClientRecord[];
  projects: ProjectItem[];
  reviews: ClientTestimonialRecord[];
}

export default function ClientsManagerClient({
  initialClients,
  projects,
  reviews,
}: ClientsManagerClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const confirm = useConfirm();
  const { showToast } = useStudioToast();
  const [clients, setClients] = useState<ClientRecord[]>(initialClients);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const rowHoverCls = isLight ? "hover:bg-neutral-50" : "hover:bg-neutral-900/50";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return clients.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        (c.role || "").toLowerCase().includes(q) ||
        (c.location || "").toLowerCase().includes(q)
    );
  }, [clients, searchQuery]);

  const getCounts = (client: ClientRecord) => {
    const projCount = projects.filter(
      (p) =>
        p.clientId === client.id ||
        (client.company && p.client.toLowerCase() === client.company.toLowerCase()) ||
        p.client.toLowerCase() === client.name.toLowerCase()
    ).length;
    const revCount = reviews.filter(
      (r) =>
        r.clientId === client.id ||
        r.name.toLowerCase() === client.name.toLowerCase()
    ).length;
    return { projCount, revCount };
  };

  const handleDelete = async (client: ClientRecord) => {
    const ok = await confirm({
      title: "Delete Client?",
      message: `Remove "${client.name}" from Global Content → Clients?`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteClientAction(client.id);
      if (res.success) {
        setClients((prev) => prev.filter((c) => c.id !== client.id));
        showToast({ type: "success", message: `"${client.name}" deleted.` });
      } else {
        showToast({ type: "error", message: res.error || "Failed to delete client." });
      }
    });
  };

  return (
    <div className="space-y-4 pb-10">
      {/* Compact Header */}
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Global Content</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>Clients</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={`Clients (${clients.length})`} />
          </h1>
        </div>

        <Button
          type="button"
          size="sm"
          variant={isLight ? "outline" : "white"}
          onClick={() => router.push("/admin/global/clients/new")}
          className="!px-3 !py-1.5 text-[11px] whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Add New Client</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* Compact Search Bar */}
      <div className={`p-3 border ${cardCls}`}>
        <CustomInputField
          label="Search Clients"
          name="search"
          size="sm"
          placeholder="Name, company, role, location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          isDark={!isLight}
        />
      </div>

      {/* Responsive Clients Table */}
      <div className={`border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-[10px] font-mono uppercase tracking-widest ${borderSep} ${textSub}`}
              >
                <th className="py-2.5 px-3 w-12">#</th>
                <th className="py-2.5 px-3">Client</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Company</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Location</th>
                <th className="py-2.5 px-3">Projects</th>
                <th className="py-2.5 px-3">Reviews</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${borderSep}`}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Users className={`w-7 h-7 ${textSub}`} />
                      <p className={`font-mono text-xs uppercase tracking-widest ${textSub}`}>
                        No clients found.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((client, idx) => {
                  const { projCount, revCount } = getCounts(client);
                  return (
                    <tr key={client.id} className={`transition-colors ${rowHoverCls}`}>
                      <td className="py-2.5 px-3 font-mono text-xs text-[#ED3327] font-bold">
                        {String(idx + 1).padStart(2, "0")}
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-9 h-9 border overflow-hidden shrink-0 ${
                              isLight ? "bg-neutral-100 border-neutral-200" : "bg-neutral-900 border-neutral-800"
                            }`}
                          >
                            {client.avatarUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={client.avatarUrl}
                                alt={client.name}
                                className="w-full h-full object-cover grayscale"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/global/clients/${client.id}`}
                              className={`font-mg12-bold text-xs sm:text-sm hover:text-[#ED3327] transition-colors block truncate ${textHeading}`}
                            >
                              {client.name}
                            </Link>
                            <span className={`font-mono text-[10px] block truncate ${textSub}`}>
                              {client.role || client.company || "Client"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-xs font-sans whitespace-nowrap hidden sm:table-cell">
                        {client.company || "—"}
                      </td>

                      <td className="py-2.5 px-3 text-xs font-mono whitespace-nowrap hidden md:table-cell">
                        {client.location || "—"}
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 text-[10px] font-mono uppercase border border-neutral-500/30">
                          {projCount}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 text-[10px] font-mono uppercase border border-sky-500/40 text-sky-400">
                          {revCount}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <StudioActionButton
                            action="view"
                            size="sm"
                            isDark={!isLight}
                            onClick={() => router.push(`/admin/global/clients/${client.id}`)}
                            title="View Client Projects & Reviews"
                          />
                          <StudioActionButton
                            action="delete"
                            size="sm"
                            isDark={!isLight}
                            disabled={isPending}
                            onClick={() => handleDelete(client)}
                            title="Delete Client"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

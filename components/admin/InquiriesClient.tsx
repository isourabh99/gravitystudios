"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Mail,
  MessageSquare,
  Send,
  Inbox,
  Bell,
  CheckCheck,
  XCircle,
  Building2,
  Phone,
} from "lucide-react";
import {
  ContactInquiry,
  UpdateTemplate,
  UpdateDeliveryLog,
  CommunicationSettings,
  MessageChannel,
} from "@/lib/cms/types";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import Button from "@/components/ui/Button";
import StudioActionButton from "@/components/ui/StudioActionButton";
import { useStudioToast } from "@/components/ui/StudioToast";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import {
  ContactThread,
  TemplatesBroadcastPanel,
  CommunicationSetupPanel,
} from "@/components/admin/InquiriesWorkspacePanels";

interface InquiriesClientProps {
  initialInquiries: ContactInquiry[];
  initialTemplates: UpdateTemplate[];
  initialLogs: UpdateDeliveryLog[];
  initialSettings: CommunicationSettings;
  accentColor?: string;
}

type WorkspaceTab = "inbox" | "updates" | "setup";
type FilterTab = "all" | "new" | "read" | "replied" | "subscribed";
type DatePreset = "all" | "today" | "7d" | "30d" | "custom";
type SortOption = "newest" | "oldest" | "name_asc" | "name_desc";

interface InquiryCounts {
  all: number;
  new: number;
  read: number;
  replied: number;
  subscribed: number;
}

function computeCounts(list: ContactInquiry[]): InquiryCounts {
  return {
    all: list.length,
    new: list.filter((i) => i.status === "new").length,
    read: list.filter((i) => i.status === "read").length,
    replied: list.filter((i) => i.status === "replied").length,
    subscribed: list.filter((i) => i.updatesConsent).length,
  };
}

function toLocalStartIso(yyyyMmDd: string): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(y, m - 1, d, 0, 0, 0, 0).toISOString();
}

function toLocalEndIso(yyyyMmDd: string): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(y, m - 1, d, 23, 59, 59, 999).toISOString();
}

function getPresetDates(preset: DatePreset, customFrom: string, customTo: string) {
  const now = new Date();
  if (preset === "today") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }
  if (preset === "7d") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }
  if (preset === "30d") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
  }
  if (preset === "custom") {
    return {
      dateFrom: customFrom ? toLocalStartIso(customFrom) : "",
      dateTo: customTo ? toLocalEndIso(customTo) : "",
    };
  }
  return { dateFrom: "", dateTo: "" };
}

export default function InquiriesClient({
  initialInquiries,
  initialTemplates,
  initialLogs,
  initialSettings,
}: InquiriesClientProps) {
  const { isLight } = useAdminTheme();
  const isDark = !isLight;
  const { showToast } = useStudioToast();

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("inbox");
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(initialInquiries);
  const [templates, setTemplates] = useState<UpdateTemplate[]>(initialTemplates);
  const [logs, setLogs] = useState<UpdateDeliveryLog[]>(initialLogs);
  const [settings, setSettings] = useState<CommunicationSettings>(initialSettings);

  const [counts, setCounts] = useState<InquiryCounts>(() =>
    computeCounts(initialInquiries)
  );
  const [selectedEmail, setSelectedEmail] = useState<string | null>(
    initialInquiries[0]?.workEmail.toLowerCase() || null
  );
  const [checkedEmails, setCheckedEmails] = useState<string[]>([]);

  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLiveSync, setIsLiveSync] = useState(true);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState<string | null>(null);

  // Chat Composer State (Isolated per channel: WhatsApp vs Email)
  const [replyChannel, setReplyChannel] = useState<MessageChannel>("whatsapp");
  const [chatMsgFilter, setChatMsgFilter] = useState<
    "all" | "inquiries" | "direct" | "updates" | "templates"
  >("all");

  const [waTemplateName, setWaTemplateName] = useState("Custom Message");
  const [waBody, setWaBody] = useState("");

  const [emailTemplateName, setEmailTemplateName] = useState("Custom Message");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  const [isSendingReply, setIsSendingReply] = useState(false);
  const isFirstRender = useRef(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const subCardCls = isLight
    ? "bg-neutral-50 border-neutral-200"
    : "bg-neutral-950 border-neutral-800";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-900";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  // Group inquiries by workEmail (WhatsApp-style contact threads)
  const threads: ContactThread[] = useMemo(() => {
    const map = new Map<string, ContactThread>();
    for (const item of inquiries) {
      const key = item.workEmail.toLowerCase();
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          email: key,
          name: `${item.firstName} ${item.lastName}`.trim(),
          firstName: item.firstName,
          lastName: item.lastName,
          company: item.company || "",
          phone: item.phone || "",
          projectType: item.projectType,
          updatesConsent: item.updatesConsent,
          unreadCount: item.status === "new" ? 1 : 0,
          inquiries: [item],
          latestAt: item.createdAt,
        });
      } else {
        existing.inquiries.push(item);
        if (item.status === "new") existing.unreadCount += 1;
        if (item.updatesConsent) existing.updatesConsent = true;
        if (!existing.phone && item.phone) existing.phone = item.phone;
        if (!existing.company && item.company) existing.company = item.company;
        if (new Date(item.createdAt) > new Date(existing.latestAt)) {
          existing.latestAt = item.createdAt;
        }
      }
    }
    return Array.from(map.values());
  }, [inquiries]);

  const activeThread =
    threads.find((t) => t.email === selectedEmail) || threads[0] || null;

  // Build channel-isolated, filterable chronological chat messages for the active thread
  const chatTimeline = useMemo(() => {
    if (!activeThread) return [];
    const incoming = activeThread.inquiries.map((inq) => ({
      id: inq.id,
      direction: "in" as const,
      at: inq.createdAt,
      title: inq.projectType,
      body: inq.message || "(No message provided)",
      meta: inq.howDidYouHear ? `Source: ${inq.howDidYouHear}` : "",
      status: inq.status,
    }));
    const outgoing = logs
      .filter(
        (l) =>
          l.recipientEmail.toLowerCase() === activeThread.email &&
          l.channel === replyChannel
      )
      .map((l) => ({
        id: l.id,
        direction: "out" as const,
        at: l.sentAt,
        channel: l.channel,
        kind: l.kind,
        templateName: l.templateName,
        title: l.subject || l.templateName || l.channel.toUpperCase(),
        body: l.body,
        status: l.status,
        error: l.error,
      }));

    const combined = [...incoming, ...outgoing].sort(
      (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
    );

    return combined.filter((msg) => {
      if (chatMsgFilter === "all") return true;
      if (chatMsgFilter === "inquiries") return msg.direction === "in";
      if (msg.direction === "in") return false;
      if (chatMsgFilter === "updates") return msg.kind === "occasional_update";
      if (chatMsgFilter === "templates") return Boolean(msg.templateName);
      if (chatMsgFilter === "direct")
        return msg.kind === "reply" && !msg.templateName;
      return true;
    });
  }, [activeThread, logs, replyChannel, chatMsgFilter]);

  const fetchFromApi = async (
    query: string,
    tab: FilterTab,
    preset: DatePreset,
    fromVal: string,
    toVal: string,
    sortVal: SortOption
  ) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("search", query.trim());
      if (tab === "subscribed") {
        params.set("updatesConsent", "true");
      } else if (tab !== "all") {
        params.set("status", tab);
      }

      const { dateFrom, dateTo } = getPresetDates(preset, fromVal, toVal);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      if (sortVal) params.set("sort", sortVal);

      const qs = params.toString();
      const [inqRes, logRes] = await Promise.all([
        fetch(`/api/inquiries${qs ? `?${qs}` : ""}`, { cache: "no-store" }),
        fetch("/api/inquiries/logs", { cache: "no-store" }),
      ]);
      const json = await inqRes.json();
      const logJson = await logRes.json().catch(() => null);

      if (inqRes.ok && json?.success && Array.isArray(json.data)) {
        setInquiries(json.data);
        if (json.counts) setCounts(json.counts);
      } else {
        showToast({
          type: "error",
          message: json?.error || "Failed to fetch inquiries.",
        });
      }
      if (logJson?.success && Array.isArray(logJson.data)) {
        setLogs(logJson.data);
      }
    } catch (err) {
      showToast({
        type: "error",
        message: (err as Error).message || "Network error while syncing.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchFromApi(searchQuery, filterTab, datePreset, customFrom, customTo, sortBy);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, filterTab, datePreset, customFrom, customTo, sortBy]);

  // Real-time chat polling (every 4s when LIVE CHAT is enabled)
  useEffect(() => {
    if (!isLiveSync || workspaceTab !== "inbox") return;
    const interval = setInterval(async () => {
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("search", searchQuery.trim());
        if (filterTab === "subscribed") params.set("updatesConsent", "true");
        else if (filterTab !== "all") params.set("status", filterTab);
        const { dateFrom, dateTo } = getPresetDates(datePreset, customFrom, customTo);
        if (dateFrom) params.set("dateFrom", dateFrom);
        if (dateTo) params.set("dateTo", dateTo);
        if (sortBy) params.set("sort", sortBy);

        const qs = params.toString();
        const [inqRes, logRes] = await Promise.all([
          fetch(`/api/inquiries${qs ? `?${qs}` : ""}`, { cache: "no-store" }),
          fetch("/api/inquiries/logs", { cache: "no-store" }),
        ]);
        const json = await inqRes.json().catch(() => null);
        const logJson = await logRes.json().catch(() => null);
        if (inqRes.ok && json?.success && Array.isArray(json.data)) {
          setInquiries(json.data);
          if (json.counts) setCounts(json.counts);
        }
        if (logJson?.success && Array.isArray(logJson.data)) {
          setLogs(logJson.data);
        }
      } catch {
        // Silent background poll
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [isLiveSync, workspaceTab, searchQuery, filterTab, datePreset, customFrom, customTo, sortBy]);

  // Auto-scroll to latest message in chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatTimeline.length, activeThread?.email]);

  const handleToggleThreadRead = async (thread: ContactThread) => {
    const markingRead = thread.unreadCount > 0;
    const action = markingRead ? "markThreadRead" : "markThreadUnread";
    try {
      const res = await fetch("/api/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, workEmail: thread.email }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        await fetchFromApi(
          searchQuery,
          filterTab,
          datePreset,
          customFrom,
          customTo,
          sortBy
        );
        showToast({ type: "success", message: json.message });
      } else {
        showToast({
          type: "error",
          message: json?.error || "Failed to update read status.",
        });
      }
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    }
  };

  const handleMarkNotReplied = async (thread: ContactThread) => {
    try {
      const res = await fetch("/api/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "markThreadNotReplied",
          workEmail: thread.email,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        await fetchFromApi(
          searchQuery,
          filterTab,
          datePreset,
          customFrom,
          customTo,
          sortBy
        );
        showToast({ type: "success", message: json.message });
      } else {
        showToast({
          type: "error",
          message: json?.error || "Failed to update replied status.",
        });
      }
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    }
  };

  const handleOpenThread = async (thread: ContactThread) => {
    setSelectedEmail(thread.email);
    setWaTemplateName("Custom Message");
    setWaBody("");
    setEmailTemplateName("Custom Message");
    setEmailSubject("");
    setEmailBody("");
    if (thread.unreadCount > 0) {
      setInquiries((prev) =>
        prev.map((item) =>
          item.workEmail.toLowerCase() === thread.email && item.status === "new"
            ? { ...item, status: "read" }
            : item
        )
      );
      try {
        await fetch("/api/inquiries", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "markThreadRead", workEmail: thread.email }),
        });
      } catch {
        // Silent
      }
    }
  };

  const handleDeleteThread = async (email: string) => {
    try {
      const res = await fetch(
        `/api/inquiries?email=${encodeURIComponent(email)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (res.ok && json?.success) {
        setDeleteConfirmEmail(null);
        if (selectedEmail === email) setSelectedEmail(null);
        await fetchFromApi(
          searchQuery,
          filterTab,
          datePreset,
          customFrom,
          customTo,
          sortBy
        );
        showToast({
          type: "success",
          message: json.message || "Conversation deleted.",
        });
      } else {
        showToast({
          type: "error",
          message: json?.error || "Failed to delete conversation.",
        });
      }
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    }
  };

  const handleSendChatReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const isWa = replyChannel === "whatsapp";
    const currentBody = isWa ? waBody : emailBody;
    const currentTplName = isWa ? waTemplateName : emailTemplateName;
    const matchedTpl =
      currentTplName !== "Custom Message"
        ? templates.find((t) => t.name === currentTplName)
        : undefined;

    if (!activeThread || !currentBody.trim()) return;
    setIsSendingReply(true);
    try {
      const res = await fetch("/api/inquiries/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: replyChannel,
          kind: "reply",
          templateId: matchedTpl?.id,
          templateName: matchedTpl?.name,
          subject: isWa
            ? ""
            : emailSubject || `Re: ${activeThread.projectType} — Gravity Studios`,
          body: currentBody,
          recipients: [
            {
              email: activeThread.email,
              phone: activeThread.phone,
              name: activeThread.name,
              firstName: activeThread.firstName,
              lastName: activeThread.lastName,
              company: activeThread.company,
              projectType: activeThread.projectType,
            },
          ],
        }),
      });
      const json = await res.json();
      if (Array.isArray(json?.data)) {
        setLogs((prev) => [...json.data, ...prev]);
      }
      if (json?.sentCount > 0) {
        if (isWa) {
          setWaBody("");
          setWaTemplateName("Custom Message");
        } else {
          setEmailBody("");
          setEmailSubject("");
          setEmailTemplateName("Custom Message");
        }
        await fetchFromApi(
          searchQuery,
          filterTab,
          datePreset,
          customFrom,
          customTo,
          sortBy
        );
      }
      showToast({
        type: json?.sentCount > 0 ? "success" : "error",
        message: json?.message || json?.error || "Failed to send reply.",
      });
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    } finally {
      setIsSendingReply(false);
    }
  };

  const toggleCheckedEmail = (email: string) => {
    setCheckedEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  };

  const statusFilterMap: { key: FilterTab; label: string }[] = [
    { key: "all", label: `All (${counts.all})` },
    { key: "new", label: `Unread (${counts.new})` },
    { key: "read", label: `Read (${counts.read})` },
    { key: "replied", label: `Replied (${counts.replied})` },
    { key: "subscribed", label: `Occasional Updates (${counts.subscribed})` },
  ];

  const dateFilterMap: { key: DatePreset; label: string }[] = [
    { key: "all", label: "All Dates" },
    { key: "today", label: "Today" },
    { key: "7d", label: "Last 7 Days" },
    { key: "30d", label: "Last 30 Days" },
    { key: "custom", label: "Custom Range" },
  ];

  const sortMap: { key: SortOption; label: string }[] = [
    { key: "newest", label: "Newest First" },
    { key: "oldest", label: "Oldest First" },
    { key: "name_asc", label: "Name (A → Z)" },
    { key: "name_desc", label: "Name (Z → A)" },
  ];

  return (
    <div className="space-y-4 select-none">
      {/* Top Mode Navigation + Select All Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            shape="square"
            variant={workspaceTab === "inbox" ? (isDark ? "white" : "brand") : "outline"}
            onClick={() => setWorkspaceTab("inbox")}
          >
            Inbox Chats ({threads.length})
          </Button>
          <Button
            type="button"
            size="sm"
            shape="square"
            variant={workspaceTab === "updates" ? (isDark ? "white" : "brand") : "outline"}
            onClick={() => setWorkspaceTab("updates")}
          >
            Occasional Updates & Templates ({logs.length})
          </Button>
          <Button
            type="button"
            size="sm"
            shape="square"
            variant={workspaceTab === "setup" ? (isDark ? "white" : "brand") : "outline"}
            onClick={() => setWorkspaceTab("setup")}
          >
            Mail & WhatsApp Setup
          </Button>
        </div>

        {workspaceTab === "inbox" && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              shape="square"
              variant={isLiveSync ? "success" : "outline"}
              onClick={() => {
                const next = !isLiveSync;
                setIsLiveSync(next);
                showToast({
                  type: "info",
                  message: next
                    ? "Real-time chat sync enabled (4s live polling)."
                    : "Real-time chat sync paused.",
                });
              }}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveSync ? "bg-white animate-pulse" : "bg-neutral-400"
                }`}
              />
              <span>{isLiveSync ? "LIVE CHAT: ON" : "LIVE CHAT: OFF"}</span>
            </Button>

            {threads.length > 0 && (
              <Button
                type="button"
                size="sm"
                shape="square"
                variant="outline"
                onClick={() =>
                  setCheckedEmails(
                    checkedEmails.length === threads.length
                      ? []
                      : threads.map((t) => t.email)
                  )
                }
              >
                {checkedEmails.length === threads.length ? "DESELECT ALL" : "SELECT ALL"}
              </Button>
            )}
            {checkedEmails.length > 0 && (
              <Button
                type="button"
                size="sm"
                shape="square"
                variant="danger"
                onClick={() => setWorkspaceTab("updates")}
              >
                <Send className="w-3.5 h-3.5" />
                <span>SEND UPDATE ({checkedEmails.length})</span>
              </Button>
            )}
          </div>
        )}
      </div>

      {/* TAB 1: WHATSAPP-STYLE CHAT INBOX */}
      {workspaceTab === "inbox" && (
        <>
          {/* Compact Single-Row Search, Filters, Date, Sort & Refresh Toolbar */}
          <div className="flex flex-wrap xl:flex-nowrap items-center gap-2">
            <div className="w-full xl:flex-1 min-w-[200px]">
              <CustomInputField
                label=""
                name="searchInquiries"
                size="sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, company, email, phone..."
                isDark={isDark}
              />
            </div>

            <div className="w-full sm:w-44 shrink-0">
              <CustomSelect
                label=""
                size="sm"
                options={statusFilterMap.map((o) => o.label)}
                value={
                  statusFilterMap.find((o) => o.key === filterTab)?.label ||
                  `All (${counts.all})`
                }
                onChange={(selected) => {
                  const found = statusFilterMap.find((o) => o.label === selected);
                  if (found) setFilterTab(found.key);
                }}
                isDark={isDark}
              />
            </div>

            <div className="w-full sm:w-36 shrink-0">
              <CustomSelect
                label=""
                size="sm"
                options={dateFilterMap.map((o) => o.label)}
                value={
                  dateFilterMap.find((o) => o.key === datePreset)?.label ||
                  "All Dates"
                }
                onChange={(selected) => {
                  const found = dateFilterMap.find((o) => o.label === selected);
                  if (found) setDatePreset(found.key);
                }}
                isDark={isDark}
              />
            </div>

            {datePreset === "custom" && (
              <>
                <div className="w-full sm:w-36 shrink-0" title="From Date">
                  <CustomInputField
                    label=""
                    name="dateFrom"
                    type="date"
                    size="sm"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    isDark={isDark}
                  />
                </div>
                <div className="w-full sm:w-36 shrink-0" title="To Date">
                  <CustomInputField
                    label=""
                    name="dateTo"
                    type="date"
                    size="sm"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    isDark={isDark}
                  />
                </div>
              </>
            )}

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <div className="flex-1 sm:w-36">
                <CustomSelect
                  label=""
                  size="sm"
                  options={sortMap.map((o) => o.label)}
                  value={
                    sortMap.find((o) => o.key === sortBy)?.label || "Newest First"
                  }
                  onChange={(selected) => {
                    const found = sortMap.find((o) => o.label === selected);
                    if (found) setSortBy(found.key);
                  }}
                  isDark={isDark}
                />
              </div>

              <StudioActionButton
                action="refresh"
                size="sm"
                isDark={isDark}
                loading={isLoading}
                disabled={isLoading}
                onClick={() =>
                  fetchFromApi(
                    searchQuery,
                    filterTab,
                    datePreset,
                    customFrom,
                    customTo,
                    sortBy
                  )
                }
                title="Refresh chats"
                ariaLabel="Refresh chats"
              />
            </div>
          </div>

          {/* WhatsApp Split Chat Layout */}
          {threads.length === 0 ? (
            <div className={`p-14 border rounded-none text-center space-y-3 font-mono ${cardCls}`}>
              <div
                className={`w-12 h-12 mx-auto rounded-none border flex items-center justify-center ${subCardCls} ${textSub}`}
              >
                <Inbox className="w-5 h-5" />
              </div>
              <h3 className={`text-sm font-bold uppercase ${textHeading}`}>
                No Conversations Found
              </h3>
              <p className={`text-xs max-w-md mx-auto ${textSub}`}>
                Try clearing filters, or wait for new contact submissions.
              </p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 lg:grid-cols-12 border rounded-none overflow-hidden lg:h-[calc(100vh-205px)] lg:min-h-[440px] ${cardCls}`}
            >
              {/* LEFT: Grouped Conversation List (Independently Scrollable) */}
              <div
                data-lenis-prevent
                className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r divide-y max-h-[360px] lg:max-h-none lg:h-full overflow-y-auto overscroll-contain ${borderSep}`}
              >
                {threads.map((thread) => {
                  const isSelected = activeThread?.email === thread.email;
                  const isUnread = thread.unreadCount > 0;
                  const isChecked = checkedEmails.includes(thread.email);
                  const latestInq = thread.inquiries[0];
                  const initials = thread.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <div
                      key={thread.email}
                      onClick={() => handleOpenThread(thread)}
                      className={`p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                        isSelected
                          ? isLight
                            ? "bg-neutral-100 border-l-2 border-l-[#ED3327]"
                            : "bg-neutral-900 border-l-2 border-l-[#ED3327]"
                          : isUnread
                          ? isLight
                            ? "bg-white hover:bg-neutral-50"
                            : "bg-[#0B0B0E] hover:bg-neutral-900/60"
                          : isLight
                          ? "bg-neutral-50/50 opacity-65 hover:opacity-100"
                          : "bg-[#070709] opacity-65 hover:opacity-100"
                      }`}
                    >
                      {/* Checkbox for Bulk Occasional Updates */}
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleCheckedEmail(thread.email)}
                        className="mt-2.5 w-3.5 h-3.5 accent-[#ED3327] cursor-pointer shrink-0"
                        title="Select for Occasional Updates"
                      />

                      {/* Square Avatar */}
                      <div
                        className={`w-9 h-9 rounded-none flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                          isUnread
                            ? "bg-[#ED3327] text-white"
                            : isLight
                            ? "bg-neutral-200 text-neutral-700"
                            : "bg-neutral-800 text-neutral-300"
                        }`}
                      >
                        {initials || "IN"}
                      </div>

                      {/* Thread Summary */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm truncate ${
                              isUnread ? `font-bold ${textHeading}` : `font-medium ${textHeading}`
                            }`}
                          >
                            {thread.name}
                          </span>
                          <span
                            suppressHydrationWarning
                            className={`text-[10px] font-mono shrink-0 ${
                              isUnread ? "text-[#ED3327] font-bold" : textSub
                            }`}
                          >
                            {new Date(thread.latestAt).toLocaleTimeString("en-GB", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-xs truncate ${textSub}`}>
                            {latestInq?.message || thread.projectType}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            {thread.inquiries.length > 1 && (
                              <span
                                className={`text-[10px] font-mono px-1.5 py-0.5 border ${subCardCls} ${textSub}`}
                                title="Total messages from this email"
                              >
                                {thread.inquiries.length}
                              </span>
                            )}
                            {thread.unreadCount > 0 && (
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#ED3327] text-white">
                                {thread.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-mono truncate ${textSub}`}>
                            {thread.email}
                          </span>
                          {thread.updatesConsent && (
                            <span className="text-[9px] font-mono px-1 py-0.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 shrink-0">
                              UPDATES
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* RIGHT: WhatsApp-Style Chat Thread + Composer */}
              {activeThread && (
                <div className="lg:col-span-8 flex flex-col h-[540px] lg:h-full min-h-0 overflow-hidden">
                  {/* Chat Header */}
                  <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${borderSep}`}>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={`text-base font-bold font-mg12-bold ${textHeading}`}>
                          {activeThread.name}
                        </h3>
                        {activeThread.updatesConsent && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 font-mono text-[10px]">
                            <Bell className="w-3 h-3" />
                            <span>OCCASIONAL UPDATES</span>
                          </span>
                        )}
                      </div>
                      <div className={`flex flex-wrap items-center gap-3 text-[11px] font-mono ${textSub}`}>
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3 h-3 text-[#ED3327]" />
                          {activeThread.email}
                        </span>
                        {activeThread.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {activeThread.phone}
                          </span>
                        )}
                        {activeThread.company && (
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {activeThread.company}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Channel Mode Switch: WhatsApp UI vs Email (Gmail/Yahoo) UI */}
                      <Button
                        type="button"
                        size="sm"
                        shape="square"
                        variant={replyChannel === "whatsapp" ? "success" : "outline"}
                        onClick={() => setReplyChannel("whatsapp")}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WHATSAPP</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        shape="square"
                        variant={replyChannel === "email" ? "danger" : "outline"}
                        onClick={() => setReplyChannel("email")}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>EMAIL</span>
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        shape="square"
                        onClick={() => handleToggleThreadRead(activeThread)}
                      >
                        {activeThread.unreadCount > 0
                          ? "MARK AS READ"
                          : "MARK AS UNREAD"}
                      </Button>

                      {activeThread.inquiries.some((i) => i.status === "replied") && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          shape="square"
                          onClick={() => handleMarkNotReplied(activeThread)}
                        >
                          MARK NOT REPLIED
                        </Button>
                      )}

                      {deleteConfirmEmail === activeThread.email ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            shape="square"
                            onClick={() => handleDeleteThread(activeThread.email)}
                          >
                            CONFIRM
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            shape="square"
                            onClick={() => setDeleteConfirmEmail(null)}
                          >
                            CANCEL
                          </Button>
                        </div>
                      ) : (
                        <StudioActionButton
                          action="delete"
                          size="sm"
                          isDark={isDark}
                          onClick={() => setDeleteConfirmEmail(activeThread.email)}
                          title="Delete conversation"
                        />
                      )}
                    </div>
                  </div>

                  {/* Chat Message Type Filter Bar */}
                  <div
                    className={`px-4 py-2 border-b flex flex-wrap items-center gap-1.5 ${borderSep}`}
                  >
                    {(
                      [
                        { key: "all", label: "All" },
                        { key: "inquiries", label: "Inquiries" },
                        { key: "direct", label: "Direct Messages" },
                        { key: "updates", label: "Occasional Updates" },
                        { key: "templates", label: "Templates" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setChatMsgFilter(f.key)}
                        className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                          chatMsgFilter === f.key
                            ? isDark
                              ? "bg-white text-black border-white font-bold"
                              : "bg-neutral-950 text-white border-neutral-950 font-bold"
                            : isDark
                            ? "bg-transparent text-neutral-400 border-neutral-800 hover:text-white"
                            : "bg-transparent text-neutral-600 border-neutral-300 hover:text-black"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* RIGHT BODY: DISTINCT WHATSAPP UI vs GMAIL/YAHOO EMAIL UI */}
                  {replyChannel === "whatsapp" ? (
                    <>
                      {/* WhatsApp Chat Bubbles Timeline (Independently Scrollable) */}
                      <div
                        data-lenis-prevent
                        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-3 ${
                          isLight ? "bg-[#EFEAE2]" : "bg-[#0B141A]"
                        }`}
                      >
                        {chatTimeline.map((msg) => {
                          const isOut = msg.direction === "out";
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isOut ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-[78%] px-3.5 py-2.5 border rounded-none space-y-1 shadow-xs ${
                                  isOut
                                    ? isLight
                                      ? "bg-[#D9FDD3] text-neutral-900 border-[#BEE7B8]"
                                      : "bg-[#005C4B] text-white border-[#007560]"
                                    : isLight
                                    ? "bg-white text-neutral-900 border-neutral-200"
                                    : "bg-[#202C33] text-neutral-100 border-[#2A3942]"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-4 text-[10px] font-mono uppercase tracking-wider">
                                  <span
                                    className={
                                      isOut
                                        ? isLight
                                          ? "text-emerald-800 font-bold"
                                          : "text-emerald-300 font-bold"
                                        : "text-[#ED3327] font-bold"
                                    }
                                  >
                                    {isOut
                                      ? msg.kind === "occasional_update"
                                        ? "YOU · OCCASIONAL UPDATE"
                                        : "YOU · WHATSAPP"
                                      : `${activeThread.firstName} · ${msg.title}`}
                                  </span>
                                  <span
                                    suppressHydrationWarning
                                    className={
                                      isOut && !isLight ? "text-emerald-200/80" : textSub
                                    }
                                  >
                                    {new Date(msg.at).toLocaleTimeString("en-GB", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </div>

                                <p className="text-sm font-sans whitespace-pre-wrap leading-relaxed">
                                  {msg.body}
                                </p>

                                {isOut && (
                                  <div className="flex items-center justify-end gap-1.5 pt-0.5 text-[10px] font-mono">
                                    {msg.status === "sent" ? (
                                      <span
                                        className={`inline-flex items-center gap-1 ${
                                          isLight ? "text-emerald-700" : "text-emerald-300"
                                        }`}
                                      >
                                        <CheckCheck className="w-3 h-3" />
                                        SENT
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[#ED3327]">
                                        <XCircle className="w-3 h-3" />
                                        FAILED{msg.error ? `: ${msg.error}` : ""}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>

                      {/* WhatsApp Bottom Composer */}
                      <form
                        onSubmit={handleSendChatReply}
                        className={`p-3 border-t space-y-2 ${
                          isLight ? "bg-[#F0F2F5] border-neutral-200" : "bg-[#111B21] border-neutral-800"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`text-[10px] font-mono uppercase ${textSub}`}>
                            WhatsApp Chat · {activeThread.phone || "No phone on record"}
                          </span>

                          <div className="flex items-center gap-2">
                            <div className="w-52">
                              <CustomSelect
                                label=""
                                size="sm"
                                menuPlacement="top"
                                options={[
                                  "Custom Message",
                                  ...templates
                                    .filter(
                                      (t) =>
                                        t.channel === "whatsapp" || t.channel === "both"
                                    )
                                    .map((t) => t.name),
                                ]}
                                value={waTemplateName}
                                onChange={(label) => {
                                  setWaTemplateName(label);
                                  if (label === "Custom Message") {
                                    setWaBody("");
                                  } else {
                                    const found = templates.find((t) => t.name === label);
                                    if (found) setWaBody(found.body);
                                  }
                                }}
                                isDark={isDark}
                              />
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              shape="square"
                              onClick={() => setWorkspaceTab("updates")}
                            >
                              + TEMPLATE
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <CustomInputField
                              label=""
                              name="waBody"
                              size="sm"
                              value={waBody}
                              onChange={(e) => setWaBody(e.target.value)}
                              placeholder={`Type a WhatsApp message to ${activeThread.name}...`}
                              isDark={isDark}
                            />
                          </div>
                          <Button
                            type="submit"
                            size="sm"
                            variant="success"
                            shape="square"
                            disabled={isSendingReply}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isSendingReply ? "SENDING..." : "SEND"}</span>
                          </Button>
                        </div>
                      </form>
                    </>
                  ) : (
                    <>
                      {/* Gmail / Yahoo Style Email Thread Cards (Independently Scrollable) */}
                      <div
                        data-lenis-prevent
                        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3 ${
                          isLight ? "bg-[#F8FAFC]" : "bg-[#08090C]"
                        }`}
                      >
                        {chatTimeline.map((msg) => {
                          const isOut = msg.direction === "out";
                          return (
                            <div
                              key={msg.id}
                              className={`p-4 border rounded-none space-y-2.5 ${
                                isOut
                                  ? isLight
                                    ? "bg-[#F0F7FF] border-[#BFDBFE] text-neutral-900"
                                    : "bg-[#0F172A] border-neutral-800 text-neutral-100"
                                  : isLight
                                  ? "bg-white border-neutral-200 text-neutral-900"
                                  : "bg-[#0D0D11] border-neutral-800 text-neutral-100"
                              }`}
                            >
                              <div className={`flex flex-wrap items-center justify-between gap-2 pb-2 border-b ${borderSep}`}>
                                <div className="space-y-0.5 min-w-0">
                                  <div className="text-xs font-mono font-bold truncate">
                                    {isOut
                                      ? `From: Gravity Studios → To: ${activeThread.email}`
                                      : `From: ${activeThread.name} <${activeThread.email}>`}
                                  </div>
                                  <div className={`text-[11px] font-mono truncate ${textSub}`}>
                                    Subject: {msg.title || activeThread.projectType}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 text-[10px] font-mono shrink-0">
                                  {isOut && (
                                    <span
                                      className={`px-1.5 py-0.5 border uppercase ${
                                        msg.status === "sent"
                                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
                                          : "border-[#ED3327]/30 bg-[#ED3327]/10 text-[#ED3327]"
                                      }`}
                                    >
                                      {msg.status}
                                    </span>
                                  )}
                                  <span suppressHydrationWarning className={textSub}>
                                    {new Date(msg.at).toLocaleString("en-GB", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </div>
                              </div>

                              <p className="text-sm font-sans whitespace-pre-wrap leading-relaxed">
                                {msg.body}
                              </p>

                              {!isOut && msg.meta && (
                                <div className={`text-[10px] font-mono ${textSub}`}>
                                  {msg.meta}
                                </div>
                              )}

                              {isOut && msg.error && (
                                <div className="text-[11px] font-mono text-[#ED3327]">
                                  Error: {msg.error}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>

                      {/* Gmail / Yahoo Style Email Composer */}
                      <form
                        onSubmit={handleSendChatReply}
                        className={`p-4 border-t space-y-2.5 ${
                          isLight ? "bg-white border-neutral-200" : "bg-[#09090C] border-neutral-800"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`text-[11px] font-mono ${textSub}`}>
                            To: <strong className={textHeading}>{activeThread.email}</strong>
                          </span>

                          <div className="flex items-center gap-2">
                            <div className="w-52">
                              <CustomSelect
                                label=""
                                size="sm"
                                menuPlacement="top"
                                options={[
                                  "Custom Message",
                                  ...templates
                                    .filter(
                                      (t) =>
                                        t.channel === "email" || t.channel === "both"
                                    )
                                    .map((t) => t.name),
                                ]}
                                value={emailTemplateName}
                                onChange={(label) => {
                                  setEmailTemplateName(label);
                                  if (label === "Custom Message") {
                                    setEmailSubject("");
                                    setEmailBody("");
                                  } else {
                                    const found = templates.find((t) => t.name === label);
                                    if (found) {
                                      setEmailSubject(found.subject || "");
                                      setEmailBody(found.body);
                                    }
                                  }
                                }}
                                isDark={isDark}
                              />
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              shape="square"
                              onClick={() => setWorkspaceTab("updates")}
                            >
                              + CREATE TEMPLATE
                            </Button>
                          </div>
                        </div>

                        <CustomInputField
                          label=""
                          name="emailSubject"
                          size="sm"
                          value={emailSubject}
                          onChange={(e) => setEmailSubject(e.target.value)}
                          placeholder="Subject line..."
                          isDark={isDark}
                        />

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
                          <div className="flex-1">
                            <CustomInputField
                              label=""
                              name="emailBody"
                              multiline
                              rows={2}
                              value={emailBody}
                              onChange={(e) => setEmailBody(e.target.value)}
                              placeholder={`Write your email reply to ${activeThread.name}...`}
                              isDark={isDark}
                              className="[&_textarea]:min-h-[60px] [&_textarea]:max-h-[84px] [&_textarea]:resize-none"
                            />
                          </div>
                          <Button
                            type="submit"
                            size="sm"
                            variant="danger"
                            shape="square"
                            disabled={isSendingReply}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isSendingReply ? "SENDING..." : "SEND MAIL"}</span>
                          </Button>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* TAB 2: OCCASIONAL UPDATES, TEMPLATES & DELIVERY RECORDS */}
      {workspaceTab === "updates" && (
        <TemplatesBroadcastPanel
          threads={threads}
          templates={templates}
          logs={logs}
          selectedEmails={checkedEmails}
          onToggleEmail={toggleCheckedEmail}
          onSelectAll={setCheckedEmails}
          onTemplatesChange={setTemplates}
          onLogsAdded={(newLogs) => setLogs((prev) => [...newLogs, ...prev])}
          isDark={isDark}
        />
      )}

      {/* TAB 3: MAIL & WHATSAPP API SETUP */}
      {workspaceTab === "setup" && (
        <CommunicationSetupPanel
          initialSettings={settings}
          onSaved={setSettings}
          isDark={isDark}
        />
      )}
    </div>
  );
}

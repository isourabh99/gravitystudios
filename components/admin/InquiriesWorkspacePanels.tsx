"use client";

import React, { useState } from "react";
import {
  Send,
  CheckCircle2,
  XCircle,
  Mail,
  MessageSquare,
  Save,
  FileText,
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
import { StudioBooleanSwitch } from "@/components/ui/StudioToggle";
import { useStudioToast, useConfirm } from "@/components/ui/StudioToast";

export interface ContactThread {
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  projectType: string;
  updatesConsent: boolean;
  unreadCount: number;
  inquiries: ContactInquiry[];
  latestAt: string;
}

interface TemplatesBroadcastPanelProps {
  threads: ContactThread[];
  templates: UpdateTemplate[];
  logs: UpdateDeliveryLog[];
  selectedEmails: string[];
  onToggleEmail: (email: string) => void;
  onSelectAll: (emails: string[]) => void;
  onTemplatesChange: (next: UpdateTemplate[]) => void;
  onLogsAdded: (newLogs: UpdateDeliveryLog[]) => void;
  isDark: boolean;
}

export function TemplatesBroadcastPanel({
  threads,
  templates,
  logs,
  selectedEmails,
  onToggleEmail,
  onSelectAll,
  onTemplatesChange,
  onLogsAdded,
  isDark,
}: TemplatesBroadcastPanelProps) {
  const { showToast } = useStudioToast();

  // Template Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tplName, setTplName] = useState("");
  const [tplChannel, setTplChannel] = useState<"email" | "whatsapp" | "both">("both");
  const [tplSubject, setTplSubject] = useState("");
  const [tplBody, setTplBody] = useState("");
  const [isSavingTpl, setIsSavingTpl] = useState(false);

  // Broadcast Composer State
  const [sendChannel, setSendChannel] = useState<MessageChannel>("email");
  const [activeTemplateId, setActiveTemplateId] = useState<string>("");
  const [sendSubject, setSendSubject] = useState(
    "Occasional Update from Gravity Studios"
  );
  const [sendBody, setSendBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [logFilter, setLogFilter] = useState<"all" | "sent" | "failed">("all");
  const confirm = useConfirm();

  const cardCls = isDark
    ? "bg-[#09090C] border-[#1C1C20] text-white"
    : "bg-white border-neutral-200 text-neutral-900 shadow-sm";
  const subCardCls = isDark
    ? "bg-neutral-950 border-neutral-800"
    : "bg-neutral-50 border-neutral-200";
  const borderSep = isDark ? "border-neutral-900" : "border-neutral-200";
  const textHeading = isDark ? "text-white" : "text-neutral-900";
  const textSub = isDark ? "text-neutral-400" : "text-neutral-500";

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingTpl(true);
    try {
      const res = await fetch("/api/inquiries/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          name: tplName,
          channel: tplChannel,
          subject: tplSubject,
          body: tplBody,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success && json.data) {
        const saved: UpdateTemplate = json.data;
        const exists = templates.some((t) => t.id === saved.id);
        onTemplatesChange(
          exists
            ? templates.map((t) => (t.id === saved.id ? saved : t))
            : [saved, ...templates]
        );
        setEditingId(null);
        setTplName("");
        setTplSubject("");
        setTplBody("");
        showToast({ type: "success", message: json.message });
      } else {
        showToast({
          type: "error",
          message: json?.error || "Failed to save template.",
        });
      }
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    } finally {
      setIsSavingTpl(false);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    const ok = await confirm({
      title: "Delete Message Template?",
      message: "Are you sure you want to permanently delete this template?",
      confirmLabel: "Delete Template",
      cancelLabel: "Cancel",
    });
    if (!ok) return;
    try {
      const res = await fetch(
        `/api/inquiries/templates?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (res.ok && json?.success) {
        onTemplatesChange(templates.filter((t) => t.id !== id));
        showToast({ type: "success", message: json.message });
      } else {
        showToast({
          type: "error",
          message: json?.error || "Failed to delete template.",
        });
      }
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    }
  };

  const handleApplyTemplate = (tpl: UpdateTemplate) => {
    setActiveTemplateId(tpl.id);
    if (tpl.subject) setSendSubject(tpl.subject);
    setSendBody(tpl.body);
    if (tpl.channel === "email" || tpl.channel === "whatsapp") {
      setSendChannel(tpl.channel);
    }
    showToast({ type: "info", message: `Loaded template "${tpl.name}".` });
  };

  const handleSendBroadcast = async () => {
    const selectedThreads = threads.filter((t) =>
      selectedEmails.includes(t.email)
    );
    if (selectedThreads.length === 0) {
      showToast({
        type: "warning",
        message: "Select at least one recipient first.",
      });
      return;
    }
    if (!sendBody.trim()) {
      showToast({
        type: "warning",
        message: "Please write or select a message body.",
      });
      return;
    }

    setIsSending(true);
    try {
      const tpl = templates.find((t) => t.id === activeTemplateId);
      const res = await fetch("/api/inquiries/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: sendChannel,
          kind: "occasional_update",
          subject: sendSubject,
          body: sendBody,
          templateId: tpl?.id,
          templateName: tpl?.name,
          recipients: selectedThreads.map((t) => ({
            email: t.email,
            phone: t.phone,
            name: t.name,
            firstName: t.firstName,
            lastName: t.lastName,
            company: t.company,
            projectType: t.projectType,
          })),
        }),
      });
      const json = await res.json();
      if (Array.isArray(json?.data)) {
        onLogsAdded(json.data);
      }
      showToast({
        type: json?.sentCount > 0 ? (json?.failedCount > 0 ? "warning" : "success") : "error",
        message: json?.message || json?.error || "Broadcast completed.",
      });
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    } finally {
      setIsSending(false);
    }
  };

  const optedInEmails = threads.filter((t) => t.updatesConsent).map((t) => t.email);
  const allEmails = threads.map((t) => t.email);

  const visibleLogs = logs.filter((l) =>
    logFilter === "all" ? true : l.status === logFilter
  );
  const sentTotal = logs.filter((l) => l.status === "sent").length;
  const failedTotal = logs.filter((l) => l.status === "failed").length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT (5 cols): Templates Builder & Saved List */}
      <div className={`lg:col-span-5 p-5 border rounded-none space-y-5 ${cardCls}`}>
        <div className={`pb-3 border-b ${borderSep}`}>
          <h3 className={`text-sm font-bold font-mg12-bold uppercase ${textHeading}`}>
            Message Templates
          </h3>
          <p className={`text-[11px] font-mono ${textSub}`}>
            Variables: {"{{firstName}}"}, {"{{lastName}}"}, {"{{name}}"}, {"{{company}}"}, {"{{projectType}}"}, {"{{email}}"}, {"{{phone}}"}, {"{{studioName}}"}
          </p>
        </div>

        <form onSubmit={handleSaveTemplate} className="space-y-3">
          <CustomInputField
            label="Template Name"
            name="tplName"
            size="sm"
            value={tplName}
            onChange={(e) => setTplName(e.target.value)}
            placeholder="e.g. Q4 Case Study Launch"
            required
            isDark={isDark}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CustomSelect
              label="Channel"
              size="sm"
              options={["both", "email", "whatsapp"]}
              value={tplChannel}
              onChange={(val) =>
                setTplChannel(val as "email" | "whatsapp" | "both")
              }
              isDark={isDark}
            />
            <CustomInputField
              label="Email Subject"
              name="tplSubject"
              size="sm"
              value={tplSubject}
              onChange={(e) => setTplSubject(e.target.value)}
              placeholder="New update from Gravity Studios"
              isDark={isDark}
            />
          </div>

          <CustomInputField
            label="Template Message Body"
            name="tplBody"
            multiline
            rows={4}
            value={tplBody}
            onChange={(e) => setTplBody(e.target.value)}
            placeholder="Hi {{firstName}}, ..."
            required
            isDark={isDark}
          />

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              size="sm"
              variant="danger"
              shape="square"
              disabled={isSavingTpl}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editingId ? "UPDATE TEMPLATE" : "SAVE TEMPLATE"}</span>
            </Button>
            {editingId && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                shape="square"
                onClick={() => {
                  setEditingId(null);
                  setTplName("");
                  setTplSubject("");
                  setTplBody("");
                }}
              >
                CANCEL
              </Button>
            )}
          </div>
        </form>

        {/* Saved Templates */}
        <div className={`pt-4 border-t space-y-2.5 ${borderSep}`}>
          <span className={`text-[10px] font-mono uppercase tracking-wider ${textSub}`}>
            Saved Templates ({templates.length})
          </span>
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className={`p-3 border rounded-none space-y-2 ${subCardCls}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className={`text-xs font-bold truncate ${textHeading}`}>
                    {tpl.name}
                  </div>
                  <div className="text-[10px] font-mono uppercase text-[#ED3327]">
                    {tpl.channel}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    shape="square"
                    onClick={() => handleApplyTemplate(tpl)}
                  >
                    USE
                  </Button>
                  <StudioActionButton
                    action="edit"
                    size="sm"
                    isDark={isDark}
                    onClick={() => {
                      setEditingId(tpl.id);
                      setTplName(tpl.name);
                      setTplChannel(tpl.channel);
                      setTplSubject(tpl.subject);
                      setTplBody(tpl.body);
                    }}
                    title="Edit template"
                  />
                  <StudioActionButton
                    action="delete"
                    size="sm"
                    isDark={isDark}
                    onClick={() => handleDeleteTemplate(tpl.id)}
                    title="Delete template"
                  />
                </div>
              </div>
              <p className={`text-[11px] font-mono line-clamp-2 ${textSub}`}>
                {tpl.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT (7 cols): Broadcast Sender + Delivery Logs */}
      <div className="lg:col-span-7 space-y-5">
        {/* Send Occasional Updates Box */}
        <div className={`p-5 border rounded-none space-y-4 ${cardCls}`}>
          <div className={`flex flex-wrap items-center justify-between gap-3 pb-3 border-b ${borderSep}`}>
            <div>
              <h3 className={`text-sm font-bold font-mg12-bold uppercase ${textHeading}`}>
                Send Occasional Updates
              </h3>
              <p className={`text-[11px] font-mono ${textSub}`}>
                Select contacts (or Select All) and send via Email or WhatsApp
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                shape="square"
                variant={sendChannel === "email" ? "danger" : "outline"}
                onClick={() => setSendChannel("email")}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>EMAIL</span>
              </Button>
              <Button
                type="button"
                size="sm"
                shape="square"
                variant={sendChannel === "whatsapp" ? "success" : "outline"}
                onClick={() => setSendChannel("whatsapp")}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WHATSAPP</span>
              </Button>
            </div>
          </div>

          {/* Recipient Checkboxes + Select All */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`text-[10px] font-mono uppercase ${textSub}`}>
                Recipients Selected: {selectedEmails.length} / {threads.length}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  shape="square"
                  variant="outline"
                  onClick={() =>
                    onSelectAll(
                      selectedEmails.length === allEmails.length ? [] : allEmails
                    )
                  }
                >
                  {selectedEmails.length === allEmails.length
                    ? "DESELECT ALL"
                    : "SELECT ALL"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  shape="square"
                  variant="outline"
                  onClick={() => onSelectAll(optedInEmails)}
                >
                  OPTED-IN ONLY ({optedInEmails.length})
                </Button>
              </div>
            </div>

            <div className={`max-h-40 overflow-y-auto border rounded-none divide-y ${borderSep} ${subCardCls}`}>
              {threads.map((t) => {
                const checked = selectedEmails.includes(t.email);
                return (
                  <label
                    key={t.email}
                    className="flex items-center justify-between gap-3 px-3 py-2 cursor-pointer text-xs font-mono"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleEmail(t.email)}
                        className="w-3.5 h-3.5 accent-[#ED3327] cursor-pointer"
                      />
                      <span className={`font-semibold truncate ${textHeading}`}>
                        {t.name}
                      </span>
                      <span className={`truncate ${textSub}`}>
                        ({sendChannel === "whatsapp" ? t.phone || "No phone" : t.email})
                      </span>
                    </div>
                    {t.updatesConsent && (
                      <span className="text-[10px] px-1.5 py-0.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 shrink-0">
                        UPDATES
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          {templates.length > 0 && (
            <CustomSelect
              label="Load Template"
              size="sm"
              options={["-- Custom Message --", ...templates.map((t) => t.name)]}
              value={
                templates.find((t) => t.id === activeTemplateId)?.name ||
                "-- Custom Message --"
              }
              onChange={(label) => {
                const found = templates.find((t) => t.name === label);
                if (found) handleApplyTemplate(found);
                else setActiveTemplateId("");
              }}
              isDark={isDark}
            />
          )}

          {sendChannel === "email" && (
            <CustomInputField
              label="Email Subject"
              name="sendSubject"
              size="sm"
              value={sendSubject}
              onChange={(e) => setSendSubject(e.target.value)}
              isDark={isDark}
            />
          )}

          <CustomInputField
            label="Message Content"
            name="sendBody"
            multiline
            rows={4}
            value={sendBody}
            onChange={(e) => setSendBody(e.target.value)}
            placeholder="Write update message... ({{firstName}} supported)"
            isDark={isDark}
          />

          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant="danger"
              shape="square"
              disabled={isSending}
              onClick={handleSendBroadcast}
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {isSending
                  ? "SENDING..."
                  : `SEND TO ${selectedEmails.length} RECIPIENT(S)`}
              </span>
            </Button>
          </div>
        </div>

        {/* Delivery Logs History (Who got sent / failed & when) */}
        <div className={`p-5 border rounded-none space-y-4 ${cardCls}`}>
          <div className={`flex flex-wrap items-center justify-between gap-3 pb-3 border-b ${borderSep}`}>
            <div>
              <h3 className={`text-sm font-bold font-mg12-bold uppercase ${textHeading}`}>
                Delivery History & Records
              </h3>
              <p className={`text-[11px] font-mono ${textSub}`}>
                Sent: <strong className="text-emerald-500">{sentTotal}</strong> · Failed:{" "}
                <strong className="text-[#ED3327]">{failedTotal}</strong>
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {(["all", "sent", "failed"] as const).map((f) => (
                <Button
                  key={f}
                  type="button"
                  size="sm"
                  shape="square"
                  variant={logFilter === f ? (isDark ? "white" : "brand") : "outline"}
                  onClick={() => setLogFilter(f)}
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>

          {visibleLogs.length === 0 ? (
            <div className={`p-8 text-center font-mono text-xs ${textSub}`}>
              <FileText className="w-5 h-5 mx-auto mb-2 opacity-60" />
              No delivery records yet.
            </div>
          ) : (
            <div className={`divide-y max-h-72 overflow-y-auto ${borderSep}`}>
              {visibleLogs.map((log) => (
                <div key={log.id} className="py-3 space-y-1 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {log.status === "sent" ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-[#ED3327] shrink-0" />
                      )}
                      <span className={`font-bold truncate ${textHeading}`}>
                        {log.recipientName}
                      </span>
                      <span className={`truncate ${textSub}`}>
                        ({log.channel === "whatsapp" ? log.recipientPhone || log.recipientEmail : log.recipientEmail})
                      </span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 border text-[10px] uppercase shrink-0 ${
                        log.status === "sent"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                          : "border-[#ED3327]/30 bg-[#ED3327]/10 text-[#ED3327]"
                      }`}
                    >
                      {log.channel} · {log.status}
                    </span>
                  </div>
                  <div className={`text-[11px] truncate ${textSub}`}>
                    {log.subject ? `${log.subject} — ` : ""}
                    {log.body}
                  </div>
                  {log.error && (
                    <div className="text-[11px] text-[#ED3327]">{log.error}</div>
                  )}
                  <div suppressHydrationWarning className={`text-[10px] ${textSub}`}>
                    {new Date(log.sentAt).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CommunicationSetupPanel({
  initialSettings,
  onSaved,
  isDark,
}: {
  initialSettings: CommunicationSettings;
  onSaved: (s: CommunicationSettings) => void;
  isDark: boolean;
}) {
  const { showToast } = useStudioToast();
  const [form, setForm] = useState<CommunicationSettings>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);

  const cardCls = isDark
    ? "bg-[#09090C] border-[#1C1C20] text-white"
    : "bg-white border-neutral-200 text-neutral-900 shadow-sm";
  const borderSep = isDark ? "border-neutral-900" : "border-neutral-200";
  const textHeading = isDark ? "text-white" : "text-neutral-900";
  const textSub = isDark ? "text-neutral-400" : "text-neutral-500";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/inquiries/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok && json?.success && json.data) {
        onSaved(json.data);
        showToast({ type: "success", message: json.message });
      } else {
        showToast({
          type: "error",
          message: json?.error || "Failed to save settings.",
        });
      }
    } catch (err) {
      showToast({ type: "error", message: (err as Error).message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* SMTP Email Setup */}
      <div className={`p-5 border rounded-none space-y-4 ${cardCls}`}>
        <div className={`pb-3 border-b ${borderSep}`}>
          <h3 className={`text-sm font-bold font-mg12-bold uppercase ${textHeading}`}>
            SMTP Mail Server Setup
          </h3>
          <p className={`text-[11px] font-mono ${textSub}`}>
            Configure Gmail App Password, Hostinger, Zoho, or custom SMTP to send real emails
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CustomInputField
            label="SMTP Host"
            name="smtpHost"
            size="sm"
            value={form.smtpHost}
            onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
            placeholder="smtp.gmail.com"
            isDark={isDark}
          />
          <CustomInputField
            label="SMTP Port"
            name="smtpPort"
            type="number"
            size="sm"
            value={String(form.smtpPort || 587)}
            onChange={(e) =>
              setForm({ ...form, smtpPort: Number(e.target.value) || 587 })
            }
            placeholder="587"
            isDark={isDark}
          />
        </div>

        <StudioBooleanSwitch
          checked={form.smtpSecure}
          onChange={(checked) => setForm({ ...form, smtpSecure: checked })}
          label="Use SSL / TLS (Port 465)"
          description="Enable for port 465; keep OFF for STARTTLS on port 587"
          isDark={isDark}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CustomInputField
            label="SMTP Username / Email"
            name="smtpUser"
            size="sm"
            value={form.smtpUser}
            onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
            placeholder="you@gmail.com"
            isDark={isDark}
          />
          <CustomInputField
            label="SMTP Password / App Password"
            name="smtpPass"
            type="password"
            size="sm"
            value={form.smtpPass}
            onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
            placeholder="••••••••••••"
            isDark={isDark}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CustomInputField
            label="From Display Name"
            name="fromName"
            size="sm"
            value={form.fromName}
            onChange={(e) => setForm({ ...form, fromName: e.target.value })}
            placeholder="Gravity Studios"
            isDark={isDark}
          />
          <CustomInputField
            label="From Email Address"
            name="fromEmail"
            size="sm"
            value={form.fromEmail}
            onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
            placeholder="hello@gravitystudios.com"
            isDark={isDark}
          />
        </div>
      </div>

      {/* WhatsApp Cloud API Setup */}
      <div className={`p-5 border rounded-none space-y-4 flex flex-col justify-between ${cardCls}`}>
        <div className="space-y-4">
          <div className={`pb-3 border-b ${borderSep}`}>
            <h3 className={`text-sm font-bold font-mg12-bold uppercase ${textHeading}`}>
              WhatsApp Cloud API Setup
            </h3>
            <p className={`text-[11px] font-mono ${textSub}`}>
              Connect Meta WhatsApp Business Cloud API for real-time chats & updates
            </p>
          </div>

          <CustomInputField
            label="WhatsApp Phone Number ID"
            name="whatsappPhoneNumberId"
            size="sm"
            value={form.whatsappPhoneNumberId}
            onChange={(e) =>
              setForm({ ...form, whatsappPhoneNumberId: e.target.value })
            }
            placeholder="e.g. 123456789012345"
            isDark={isDark}
          />

          <CustomInputField
            label="Meta Permanent Access Token"
            name="whatsappAccessToken"
            type="password"
            size="sm"
            value={form.whatsappAccessToken}
            onChange={(e) =>
              setForm({ ...form, whatsappAccessToken: e.target.value })
            }
            placeholder="EAAG..."
            isDark={isDark}
          />
        </div>

        <div className="pt-4 flex justify-end">
          <Button
            type="submit"
            size="sm"
            variant="danger"
            shape="square"
            disabled={isSaving}
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? "SAVING..." : "SAVE MAIL & WHATSAPP SETUP"}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}

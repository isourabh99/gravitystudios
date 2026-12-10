"use client";

import React, { useState } from "react";
import { AdminPermissionKey, AdminRole, AdminUser } from "@/lib/cms/types";
import { ALL_PERMISSIONS } from "@/lib/auth/rbac-constants";
import { useAdminTheme } from "./AdminThemeContext";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import { StudioBooleanSwitch } from "@/components/ui/StudioToggle";
import StudioActionButton from "@/components/ui/StudioActionButton";
import { useStudioToast, useConfirm } from "@/components/ui/StudioToast";
import Button from "@/components/ui/Button";
import {
  ShieldCheck,
  Users,
  Plus,
  Lock,
  Ban,
  CheckCircle2,
  Edit3,
  Trash2,
  UserPlus,
  KeyRound,
} from "lucide-react";

interface RolesUsersClientProps {
  initialRoles: AdminRole[];
  initialUsers: Omit<AdminUser, "passwordHash">[];
  currentUsername: string;
}

export default function RolesUsersClient({
  initialRoles,
  initialUsers,
  currentUsername,
}: RolesUsersClientProps) {
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState<"roles" | "users">("roles");
  const [roles, setRoles] = useState<AdminRole[]>(initialRoles);
  const [users, setUsers] = useState<Omit<AdminUser, "passwordHash">[]>(initialUsers);

  // Role Form State
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleName, setRoleName] = useState("");
  const [roleDesc, setRoleDesc] = useState("");
  const [rolePerms, setRolePerms] = useState<AdminPermissionKey[]>(["profile"]);
  const [savingRole, setSavingRole] = useState(false);

  // User Form State
  const [newUsername, setNewUsername] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRoleId, setNewRoleId] = useState<string>(initialRoles[1]?.id || initialRoles[0]?.id || "role-sales");
  const [creatingUser, setCreatingUser] = useState(false);

  const cardCls = `border p-6 transition-colors ${
    isLight ? "bg-white border-neutral-200" : "bg-[#0B0C0E] border-neutral-800"
  }`;

  const flash = (type: "ok" | "err", text: string) => {
    showToast({
      type: type === "ok" ? "success" : "error",
      title: type === "ok" ? "ACCESS UPDATED" : "ACTION FAILED",
      message: text,
    });
  };

  const resetRoleForm = () => {
    setEditingRoleId(null);
    setRoleName("");
    setRoleDesc("");
    setRolePerms(["profile"]);
  };

  const startEditRole = (role: AdminRole) => {
    setEditingRoleId(role.id);
    setRoleName(role.name);
    setRoleDesc(role.description || "");
    setRolePerms([...role.permissions]);
  };

  const togglePerm = (key: AdminPermissionKey) => {
    setRolePerms((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) {
      flash("err", "Role name is required.");
      return;
    }
    setSavingRole(true);
    try {
      const res = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingRoleId || undefined,
          name: roleName.trim(),
          description: roleDesc.trim(),
          permissions: rolePerms,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        flash("err", data.error || "Failed to save role.");
      } else {
        const saved: AdminRole = data.data;
        setRoles((prev) => {
          const exists = prev.some((r) => r.id === saved.id);
          return exists ? prev.map((r) => (r.id === saved.id ? saved : r)) : [...prev, saved];
        });
        flash("ok", `Role "${saved.name}" saved.`);
        resetRoleForm();
      }
    } catch {
      flash("err", "Network error saving role.");
    } finally {
      setSavingRole(false);
    }
  };

  const handleDeleteRole = async (role: AdminRole) => {
    if (role.isSystem) return;
    const ok = await confirm({
      title: `Delete Role "${role.name}"?`,
      message: "Users assigned to this role may lose access until reassigned.",
      confirmLabel: "Delete Role",
      cancelLabel: "Cancel",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/roles?id=${encodeURIComponent(role.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        flash("err", data.error || "Could not delete role.");
      } else {
        setRoles((prev) => prev.filter((r) => r.id !== role.id));
        if (editingRoleId === role.id) resetRoleForm();
        flash("ok", `Role "${role.name}" deleted.`);
      }
    } catch {
      flash("err", "Network error deleting role.");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername.trim(),
          fullName: newFullName.trim(),
          email: newEmail.trim(),
          password: newPassword,
          roleId: newRoleId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        flash("err", data.error || "Failed to create user.");
      } else {
        setUsers((prev) => [...prev, data.data]);
        setNewUsername("");
        setNewFullName("");
        setNewEmail("");
        setNewPassword("");
        flash("ok", `User @${data.data.username} created.`);
      }
    } catch {
      flash("err", "Network error creating user.");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleUpdateUser = async (
    userId: string,
    updates: { roleId?: string; isBlocked?: boolean }
  ) => {
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, ...updates }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        flash("err", data.error || "Failed to update user.");
      } else {
        setUsers((prev) => prev.map((u) => (u.id === userId ? data.data : u)));
        if (typeof updates.isBlocked === "boolean") {
          flash(
            "ok",
            updates.isBlocked
              ? `User @${data.data.username} has been blocked from logging in.`
              : `User @${data.data.username} has been unblocked.`
          );
        } else {
          flash("ok", `Updated role for @${data.data.username}.`);
        }
      }
    } catch {
      flash("err", "Network error updating user.");
    }
  };

  const handleDeleteUser = async (user: Omit<AdminUser, "passwordHash">) => {
    const ok = await confirm({
      title: `Delete User @${user.username}?`,
      message: `This will permanently remove ${user.fullName}'s account and revoke all admin access.`,
      confirmLabel: "Delete User",
      cancelLabel: "Cancel",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/users?id=${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        flash("err", data.error || "Failed to delete user.");
      } else {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        flash("ok", `User @${user.username} deleted.`);
      }
    } catch {
      flash("err", "Network error deleting user.");
    }
  };

  const assignableRoles = roles.filter((r) => r.id !== "role-super-admin");
  const roleNames = assignableRoles.map((r) => r.name);
  const getRoleNameById = (id: string) =>
    roles.find((r) => r.id === id)?.name || assignableRoles[0]?.name || "Sales";
  const getRoleIdByName = (name: string) =>
    assignableRoles.find((r) => r.name === name)?.id || assignableRoles[0]?.id || "role-sales";

  return (
    <div className="space-y-6">
      {/* Top Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#ED3327] block">
            ACCESS CONTROL & GOVERNANCE
          </span>
          <h2 className={`text-xl font-bold tracking-tight ${isLight ? "text-neutral-900" : "text-white"}`}>
            Roles, Permissions & Team Users
          </h2>
          <p className={`text-xs font-mono mt-1 ${isLight ? "text-neutral-500" : "text-neutral-400"}`}>
            Create custom roles, assign sidebar/route permissions, and manage or block user accounts.
          </p>
        </div>

        <div className={`flex border ${isLight ? "border-neutral-300 bg-neutral-100" : "border-neutral-800 bg-black"}`}>
          <button
            type="button"
            onClick={() => setActiveTab("roles")}
            className={`px-4 py-2.5 text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === "roles"
                ? isLight
                  ? "bg-neutral-900 text-white font-bold"
                  : "bg-white text-black font-bold"
                : isLight
                ? "text-neutral-600 hover:text-black"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Roles ({roles.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2.5 text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === "users"
                ? isLight
                  ? "bg-neutral-900 text-white font-bold"
                  : "bg-white text-black font-bold"
                : isLight
                ? "text-neutral-600 hover:text-black"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Users ({users.length})
          </button>
        </div>
      </div>

      {activeTab === "roles" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Roles List */}
          <div className="lg:col-span-5 space-y-3">
            {roles.map((role) => {
              const userCount = users.filter((u) => u.roleId === role.id).length;
              const isEditing = editingRoleId === role.id;
              return (
                <div
                  key={role.id}
                  className={`border p-5 transition-colors ${
                    isEditing
                      ? "border-[#ED3327]"
                      : isLight
                      ? "bg-white border-neutral-200"
                      : "bg-[#0B0C0E] border-neutral-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className={`text-sm font-bold ${isLight ? "text-neutral-900" : "text-white"}`}>
                          {role.name}
                        </h3>
                        {role.isSystem && (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 border border-[#ED3327]/40 text-[#ED3327]">
                            System
                          </span>
                        )}
                      </div>
                      <p className={`text-xs font-mono mt-1 ${isLight ? "text-neutral-500" : "text-neutral-400"}`}>
                        {role.description || "Custom access role"}
                      </p>
                      <div className="flex items-center gap-3 mt-3 text-[10px] font-mono uppercase text-neutral-500">
                        <span>{role.permissions.length} Permissions</span>
                        <span>•</span>
                        <span>{userCount} Users</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <StudioActionButton
                        action="edit"
                        size="sm"
                        isDark={!isLight}
                        title="Edit Role"
                        onClick={() => startEditRole(role)}
                      />
                      {!role.isSystem && (
                        <StudioActionButton
                          action="delete"
                          size="sm"
                          isDark={!isLight}
                          title="Delete Role"
                          onClick={() => handleDeleteRole(role)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Create / Edit Role Form */}
          <form onSubmit={handleSaveRole} className={`lg:col-span-7 space-y-6 ${cardCls}`}>
            <div className="flex items-center justify-between border-b pb-4 border-neutral-800/30">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#ED3327]">
                  {editingRoleId ? "EDIT ROLE PERMISSIONS" : "CREATE NEW ROLE"}
                </span>
                <h3 className={`text-base font-bold ${isLight ? "text-neutral-900" : "text-white"}`}>
                  {editingRoleId ? `Editing: ${roleName}` : "Define Role & Route Access"}
                </h3>
              </div>
              {editingRoleId && (
                <button
                  type="button"
                  onClick={resetRoleForm}
                  className="text-xs font-mono uppercase text-neutral-500 hover:text-[#ED3327] cursor-pointer"
                >
                  + New Role
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CustomInputField
                label="Role Name"
                name="roleName"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                placeholder="e.g. Sales, Content Editor"
                required
                isDark={!isLight}
              />
              <CustomInputField
                label="Description"
                name="roleDesc"
                value={roleDesc}
                onChange={(e) => setRoleDesc(e.target.value)}
                placeholder="e.g. Manages leads and inquiries"
                isDark={!isLight}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                  Sidebar & Route Permissions
                </span>
                <span className="text-[11px] font-mono text-[#ED3327]">
                  {rolePerms.length} / {ALL_PERMISSIONS.length} enabled
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ALL_PERMISSIONS.map((perm) => {
                  const enabled = rolePerms.includes(perm.key);
                  return (
                    <StudioBooleanSwitch
                      key={perm.key}
                      checked={enabled}
                      onChange={() => togglePerm(perm.key)}
                      label={perm.label}
                      description={perm.route}
                      isDark={!isLight}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              {editingRoleId && (
                <Button type="button" variant="outline" shape="square" onClick={resetRoleForm}>
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                variant={isLight ? "brand" : "white-green"}
                shape="square"
                disabled={savingRole}
                className="text-xs font-mono uppercase tracking-wider font-bold"
              >
                {savingRole ? "SAVING..." : editingRoleId ? "UPDATE ROLE" : "CREATE ROLE"}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Create User Form */}
          <form onSubmit={handleCreateUser} className={`lg:col-span-4 space-y-4 ${cardCls}`}>
            <div className="border-b pb-3 border-neutral-800/30">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#ED3327] flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5" />
                PROVISION NEW USER
              </span>
              <h3 className={`text-base font-bold mt-1 ${isLight ? "text-neutral-900" : "text-white"}`}>
                Create Team Account
              </h3>
            </div>

            <CustomInputField
              label="Username (for Login)"
              name="username"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="e.g. rahul.sales"
              required
              isDark={!isLight}
            />
            <CustomInputField
              label="Full Name"
              name="fullName"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="e.g. Rahul Verma"
              required
              isDark={!isLight}
            />
            <CustomInputField
              label="Email (for Forgot Password OTP)"
              name="email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="rahul@company.com"
              required
              isDark={!isLight}
            />
            <CustomInputField
              label="Initial Password"
              name="password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 4 characters"
              required
              isDark={!isLight}
            />
            <CustomSelect
              label="Assign Role"
              value={getRoleNameById(newRoleId)}
              onChange={(val) => setNewRoleId(getRoleIdByName(val))}
              options={roleNames}
              isDark={!isLight}
            />

            <Button
              type="submit"
              variant={isLight ? "brand" : "white-green"}
              shape="square"
              disabled={creatingUser}
              className="w-full text-xs font-mono uppercase tracking-wider font-bold"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 inline" />
              {creatingUser ? "CREATING USER..." : "CREATE USER ACCOUNT"}
            </Button>
          </form>

          {/* Right: Users List & Block Control */}
          <div className={`lg:col-span-8 space-y-4 ${cardCls}`}>
            <div className="flex items-center justify-between border-b pb-3 border-neutral-800/30">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#ED3327]">
                  USER DIRECTORY & ACCESS CONTROL
                </span>
                <h3 className={`text-base font-bold ${isLight ? "text-neutral-900" : "text-white"}`}>
                  All Admin & Team Accounts ({users.length})
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {users.map((u) => {
                const isPrimary = u.id === "user-super-admin";
                const isSelf = u.username === currentUsername;
                return (
                  <div
                    key={u.id}
                    className={`border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      u.isBlocked
                        ? "border-rose-700/50 bg-rose-950/10"
                        : isLight
                        ? "border-neutral-200 bg-neutral-50/70"
                        : "border-neutral-800 bg-black/40"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm font-bold ${isLight ? "text-neutral-900" : "text-white"}`}>
                          {u.fullName}
                        </span>
                        <span className="text-xs font-mono text-[#ED3327]">@{u.username}</span>
                        {isSelf && (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 border border-emerald-600/40 text-emerald-500">
                            You
                          </span>
                        )}
                        {u.isBlocked ? (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-rose-600 text-white font-bold">
                            BLOCKED
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 border border-emerald-600/40 text-emerald-500">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono text-neutral-500 truncate">
                        {u.email}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <div className="w-44">
                        {isPrimary ? (
                          <div
                            className={`px-3 py-2 border text-xs font-mono ${
                              isLight
                                ? "bg-neutral-100 border-neutral-300 text-neutral-600"
                                : "bg-neutral-900 border-neutral-800 text-neutral-400"
                            }`}
                          >
                            {getRoleNameById(u.roleId)}
                          </div>
                        ) : (
                          <CustomSelect
                            label=""
                            size="sm"
                            value={getRoleNameById(u.roleId)}
                            onChange={(val) => handleUpdateUser(u.id, { roleId: getRoleIdByName(val) })}
                            options={roleNames}
                            isDark={!isLight}
                          />
                        )}
                      </div>

                      {isPrimary ? (
                        <div className="px-3 py-2 border border-neutral-800/30 text-[10px] font-mono uppercase text-neutral-500">
                          Always Allowed
                        </div>
                      ) : (
                        <StudioBooleanSwitch
                          checked={!u.isBlocked}
                          onChange={(allowed: boolean) => handleUpdateUser(u.id, { isBlocked: !allowed })}
                          label={u.isBlocked ? "Blocked" : "Allowed"}
                          isDark={!isLight}
                        />
                      )}

                      {!isPrimary && (
                        <StudioActionButton
                          action="delete"
                          size="sm"
                          isDark={!isLight}
                          title="Delete User"
                          onClick={() => handleDeleteUser(u)}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

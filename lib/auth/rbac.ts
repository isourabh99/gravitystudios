import { connectToDatabase } from "@/lib/db/mongodb";
import { cachedQuery, invalidateCachePrefix } from "@/lib/cms/ttlCache";
import {
  AdminPermissionKey,
  AdminRole,
  AdminUser,
} from "@/lib/cms/types";
import { hashPasscode, checkAdminCredentials } from "@/lib/auth/adminAuth";
import { getCommunicationSettings } from "@/lib/cms/store";
import nodemailer from "nodemailer";
import {
  ALL_PERMISSIONS,
  getRequiredPermissionForPath,
  getFirstAllowedRoute,
} from "@/lib/auth/rbac-constants";

export { ALL_PERMISSIONS, getRequiredPermissionForPath, getFirstAllowedRoute };

const DEFAULT_ROLES: AdminRole[] = [
  {
    id: "role-super-admin",
    name: "Super Admin",
    description: "Full unrestricted access to all CMS modules, users, and roles.",
    permissions: ALL_PERMISSIONS.map((p) => p.key),
    isSystem: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "role-sales",
    name: "Sales",
    description: "Access to Contact Inquiries, WhatsApp/Email chats, and own profile.",
    permissions: ["inquiries", "profile"],
    isSystem: false,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

let memoryRolesCache: AdminRole[] = [...DEFAULT_ROLES];

interface StoredAdminUser extends AdminUser {
  passwordHash?: string;
}

const DEFAULT_PASS = process.env.ADMIN_PASSWORD || "gravity2026!";

let memoryUsersCache: StoredAdminUser[] = [
  {
    id: "user-super-admin",
    username: "admin",
    fullName: "Studio Administrator",
    email: process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || "",
    roleId: "role-super-admin",
    roleName: "Super Admin",
    bio: "Primary Gravity Studios Administrator.",
    avatarUrl: "",
    isBlocked: false,
    adminTheme: "dark",
    passwordHash: hashPasscode(DEFAULT_PASS),
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

function sanitizeUser(u: StoredAdminUser): AdminUser {
  const { passwordHash, ...rest } = u;
  return rest;
}

/* =========================================================================
   ROLES CRUD (`admin_roles`)
   ========================================================================= */
export async function getAdminRoles(): Promise<AdminRole[]> {
  return cachedQuery("rbac:roles", 300_000, async () => {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        const docs = await db.collection("admin_roles").find({}).toArray();
        if (docs.length > 0) {
          memoryRolesCache = docs.map((d: any) => {
            const { _id, ...rest } = d;
            return rest as AdminRole;
          });
          // Ensure Super Admin role always includes any newly added permissions
          const allKeys = ALL_PERMISSIONS.map((p) => p.key);
          const superRoleIdx = memoryRolesCache.findIndex((r) => r.id === "role-super-admin");
          if (superRoleIdx !== -1) {
            const currentPerms = memoryRolesCache[superRoleIdx].permissions || [];
            if (allKeys.some((k) => !currentPerms.includes(k))) {
              const updatedSuper: AdminRole = {
                ...memoryRolesCache[superRoleIdx],
                permissions: allKeys,
                updatedAt: new Date().toISOString(),
              };
              memoryRolesCache[superRoleIdx] = updatedSuper;
              await db
                .collection("admin_roles")
                .updateOne({ id: "role-super-admin" }, { $set: updatedSuper });
            }
          }
        } else {
          // Seed default roles once if collection is empty
          await db.collection("admin_roles").insertMany(DEFAULT_ROLES.map((r) => ({ ...r })));
          memoryRolesCache = [...DEFAULT_ROLES];
        }
        return memoryRolesCache;
      }
    } catch {
      // Silent fallback
    }
    return memoryRolesCache;
  });
}

export async function saveAdminRole(
  roleInput: Partial<AdminRole> & { name: string; permissions: AdminPermissionKey[] }
): Promise<AdminRole> {
  const existingRoles = await getAdminRoles();
  const id =
    roleInput.id ||
    `role-${roleInput.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

  const existing = existingRoles.find((r) => r.id === id);
  const saved: AdminRole = {
    id,
    name: roleInput.name.trim(),
    description: (roleInput.description || "").trim(),
    permissions:
      existing?.id === "role-super-admin"
        ? ALL_PERMISSIONS.map((p) => p.key)
        : Array.from(new Set(roleInput.permissions)),
    isSystem: existing?.isSystem ?? false,
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  memoryRolesCache = existing
    ? existingRoles.map((r) => (r.id === id ? saved : r))
    : [...existingRoles, saved];

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("admin_roles")
        .updateOne({ id }, { $set: saved }, { upsert: true });
    }
  } catch {
    // Silent fallback
  }

  invalidateCachePrefix("rbac:");
  return saved;
}

export async function deleteAdminRole(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const roles = await getAdminRoles();
  const target = roles.find((r) => r.id === id);
  if (!target) return { success: false, error: "Role not found." };
  if (target.isSystem || target.id === "role-super-admin") {
    return { success: false, error: "System Super Admin role cannot be deleted." };
  }

  memoryRolesCache = roles.filter((r) => r.id !== id);
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("admin_roles").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  invalidateCachePrefix("rbac:");
  return { success: true };
}

/* =========================================================================
   USERS CRUD (`admin_users`)
   ========================================================================= */
async function loadStoredUsers(): Promise<StoredAdminUser[]> {
  return cachedQuery("rbac:users", 300_000, loadStoredUsersUncached);
}

async function loadStoredUsersUncached(): Promise<StoredAdminUser[]> {
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const docs = await db.collection("admin_users").find({}).toArray();
      if (docs.length > 0) {
        memoryUsersCache = docs.map((d: any) => {
          const { _id, ...rest } = d;
          return rest as StoredAdminUser;
        });
        // Keep primary Super Admin synced if `profiles` was updated more recently
        const profileDoc = (await db.collection("profiles").findOne({ id: "active" })) as any;
        const superIdx = memoryUsersCache.findIndex((u) => u.id === "user-super-admin");
        if (profileDoc && superIdx !== -1) {
          const superUser = memoryUsersCache[superIdx];
          const profTime = Date.parse(profileDoc.updatedAt || "") || 0;
          const userTime = Date.parse(superUser.updatedAt || superUser.createdAt || "") || 0;
          if (profTime > userTime) {
            const synced: StoredAdminUser = {
              ...superUser,
              username: profileDoc.username ? String(profileDoc.username).trim().toLowerCase() : superUser.username,
              fullName: profileDoc.fullName || superUser.fullName,
              email: profileDoc.email !== undefined ? String(profileDoc.email).trim().toLowerCase() : superUser.email,
              avatarUrl: profileDoc.avatarUrl ?? superUser.avatarUrl,
              bio: profileDoc.bio ?? superUser.bio,
              adminTheme: profileDoc.adminTheme || superUser.adminTheme,
              passwordHash: profileDoc.passwordHash || superUser.passwordHash,
              updatedAt: profileDoc.updatedAt,
            };
            memoryUsersCache[superIdx] = synced;
            await db.collection("admin_users").updateOne({ id: "user-super-admin" }, { $set: synced });
          }
        }
        // Enforce single Super Admin invariant on loaded records
        for (let i = 0; i < memoryUsersCache.length; i++) {
          const u = memoryUsersCache[i];
          if (u.id === "user-super-admin" && (u.roleId !== "role-super-admin" || u.isBlocked)) {
            const healed = {
              ...u,
              roleId: "role-super-admin",
              roleName: "Super Admin",
              isBlocked: false,
            };
            memoryUsersCache[i] = healed;
            await db.collection("admin_users").updateOne({ id: u.id }, { $set: healed });
          } else if (u.id !== "user-super-admin" && u.roleId === "role-super-admin") {
            const healed = { ...u, roleId: "role-sales", roleName: "Sales" };
            memoryUsersCache[i] = healed;
            await db.collection("admin_users").updateOne({ id: u.id }, { $set: healed });
          }
        }
      } else {
        // Sync primary admin from `profiles` if present
        const profileDoc = await db.collection("profiles").findOne({ id: "active" });
        const primary: StoredAdminUser = {
          ...memoryUsersCache[0],
          username: (profileDoc as any)?.username || "admin",
          fullName: (profileDoc as any)?.fullName || "Studio Administrator",
          email: (profileDoc as any)?.email || memoryUsersCache[0].email,
          avatarUrl: (profileDoc as any)?.avatarUrl || "",
          bio: (profileDoc as any)?.bio || "",
          adminTheme: (profileDoc as any)?.adminTheme || "dark",
          passwordHash:
            (profileDoc as any)?.passwordHash || hashPasscode(DEFAULT_PASS),
        };
        await db.collection("admin_users").insertOne({ ...primary });
        memoryUsersCache = [primary];
      }
      return memoryUsersCache;
    }
  } catch {
    // Silent fallback
  }
  return memoryUsersCache;
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const [users, roles] = await Promise.all([loadStoredUsers(), getAdminRoles()]);
  return users.map((u) => {
    const role = roles.find((r) => r.id === u.roleId);
    return sanitizeUser({ ...u, roleName: role?.name || u.roleName || "User" });
  });
}

export async function getAdminUserWithRole(
  usernameOrId: string
): Promise<{ user: AdminUser; role: AdminRole } | null> {
  const [users, roles] = await Promise.all([loadStoredUsers(), getAdminRoles()]);
  const needle = usernameOrId.trim().toLowerCase();
  const found = users.find(
    (u) => u.id === usernameOrId || u.username.toLowerCase() === needle
  );
  if (!found) return null;
  const role =
    roles.find((r) => r.id === found.roleId) ||
    roles.find((r) => r.id === "role-super-admin") ||
    DEFAULT_ROLES[0];
  return {
    user: sanitizeUser({ ...found, roleName: role.name }),
    role,
  };
}

export async function getAdminUserProfileData(
  usernameOrId: string
): Promise<{ user: AdminUser; role: AdminRole } | null> {
  const [users, roles] = await Promise.all([loadStoredUsers(), getAdminRoles()]);
  const needle = usernameOrId.trim().toLowerCase();
  const found = users.find(
    (u) => u.id === usernameOrId || u.username.toLowerCase() === needle
  );
  if (!found) return null;
  const role =
    roles.find((r) => r.id === found.roleId) ||
    roles.find((r) => r.id === "role-super-admin") ||
    DEFAULT_ROLES[0];
  return {
    user: sanitizeUser({ ...found, roleName: role.name }),
    role,
  };
}

export async function createAdminUser(input: {
  username: string;
  fullName: string;
  email: string;
  password: string;
  roleId: string;
}): Promise<{ success: boolean; data?: AdminUser; error?: string }> {
  const username = input.username.trim().toLowerCase();
  if (!username || !input.password) {
    return { success: false, error: "Username and password are required." };
  }
  if (input.password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters." };
  }

  const users = await loadStoredUsers();
  if (users.some((u) => u.username.toLowerCase() === username)) {
    return { success: false, error: `Username "${username}" already exists.` };
  }

  const roles = await getAdminRoles();
  const nonSuperRoles = roles.filter((r) => r.id !== "role-super-admin");
  if (input.roleId === "role-super-admin") {
    return {
      success: false,
      error: "Only one Super Admin account is allowed. Please assign another role.",
    };
  }
  const role =
    nonSuperRoles.find((r) => r.id === input.roleId) ||
    nonSuperRoles[0] ||
    roles[0];

  const newUser: StoredAdminUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    username,
    fullName: (input.fullName || username).trim(),
    email: (input.email || "").trim().toLowerCase(),
    roleId: role.id,
    roleName: role.name,
    bio: "",
    avatarUrl: "",
    isBlocked: false,
    adminTheme: "dark",
    passwordHash: hashPasscode(input.password),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  memoryUsersCache = [...users, newUser];
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("admin_users").insertOne({ ...newUser });
    }
  } catch {
    // Silent fallback
  }

  invalidateCachePrefix("rbac:");
  return { success: true, data: sanitizeUser(newUser) };
}

export async function updateAdminUserRecord(
  id: string,
  updates: Partial<AdminUser> & { password?: string }
): Promise<{ success: boolean; data?: AdminUser; error?: string }> {
  const users = await loadStoredUsers();
  const existing = users.find((u) => u.id === id);
  if (!existing) return { success: false, error: "User not found." };

  const roles = await getAdminRoles();
  const nextRoleId = updates.roleId || existing.roleId;
  const role = roles.find((r) => r.id === nextRoleId);

  if (existing.id === "user-super-admin") {
    if (updates.isBlocked === true) {
      return { success: false, error: "Primary Super Admin cannot be blocked." };
    }
    if (updates.roleId && updates.roleId !== "role-super-admin") {
      return { success: false, error: "Primary Super Admin role cannot be changed." };
    }
  } else if (updates.roleId === "role-super-admin") {
    return {
      success: false,
      error: "Only one Super Admin is allowed in the system.",
    };
  }

  if (updates.username) {
    const desired = updates.username.trim().toLowerCase();
    if (users.some((u) => u.id !== id && u.username.toLowerCase() === desired)) {
      return { success: false, error: `Username "${desired}" is already taken.` };
    }
  }

  const updated: StoredAdminUser = {
    ...existing,
    ...updates,
    id: existing.id,
    username: updates.username
      ? updates.username.trim().toLowerCase()
      : existing.username,
    email:
      updates.email !== undefined
        ? updates.email.trim().toLowerCase()
        : existing.email,
    roleId: nextRoleId,
    roleName: role?.name || existing.roleName,
    passwordHash: updates.password
      ? hashPasscode(updates.password)
      : existing.passwordHash,
    updatedAt: new Date().toISOString(),
  };

  memoryUsersCache = users.map((u) => (u.id === id ? updated : u));

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("admin_users")
        .updateOne({ id }, { $set: updated }, { upsert: true });
    }
  } catch {
    // Silent fallback
  }

  invalidateCachePrefix("rbac:");
  return { success: true, data: sanitizeUser(updated) };
}

export async function deleteAdminUserRecord(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const users = await loadStoredUsers();
  const target = users.find((u) => u.id === id);
  if (id === "user-super-admin" || target?.roleId === "role-super-admin") {
    return { success: false, error: "Primary Super Admin cannot be deleted." };
  }
  memoryUsersCache = users.filter((u) => u.id !== id);
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("admin_users").deleteOne({ id });
    }
  } catch {
    // Silent fallback
  }
  invalidateCachePrefix("rbac:");
  return { success: true };
}

/* =========================================================================
   AUTHENTICATION & PASSWORD RESET VIA EMAIL OTP
   ========================================================================= */
export async function verifyUserCredentials(
  usernameInput: string,
  passwordInput: string
): Promise<{ ok: boolean; user?: AdminUser; role?: AdminRole; error?: string }> {
  const uname = usernameInput.trim().toLowerCase();
  if (!uname || !passwordInput) {
    return { ok: false, error: "Username and passcode are required." };
  }

  const [users, roles] = await Promise.all([loadStoredUsers(), getAdminRoles()]);
  const matched = users.find(
    (u) => u.username.toLowerCase() === uname || (u.email && u.email.toLowerCase() === uname)
  );

  if (!matched) {
    return { ok: false, error: "Invalid username or passcode." };
  }

  if (matched.isBlocked) {
    return {
      ok: false,
      error: "Your account has been blocked by the administrator.",
    };
  }

  const passOk = matched.passwordHash
    ? hashPasscode(passwordInput) === matched.passwordHash
    : checkAdminCredentials(passwordInput);

  if (!passOk) {
    return { ok: false, error: "Invalid username or passcode." };
  }

  const role =
    roles.find((r) => r.id === matched.roleId) ||
    roles.find((r) => r.id === "role-super-admin") ||
    DEFAULT_ROLES[0];

  return {
    ok: true,
    user: sanitizeUser({ ...matched, roleName: role.name }),
    role,
  };
}

interface StoredOtp {
  userId: string;
  username: string;
  email: string;
  otp: string;
  expiresAt: number;
}

let memoryOtpCache: StoredOtp[] = [];

export async function createAndSendPasswordOtp(
  identifier: string
): Promise<{ success: boolean; maskedEmail?: string; error?: string }> {
  const needle = identifier.trim().toLowerCase();
  if (!needle) {
    return { success: false, error: "Please enter your username or email." };
  }

  const users = await loadStoredUsers();
  const user = users.find(
    (u) => u.username.toLowerCase() === needle || (u.email && u.email.toLowerCase() === needle)
  );

  if (!user) {
    return { success: false, error: "No admin user found with that username or email." };
  }
  if (user.isBlocked) {
    return { success: false, error: "Account is blocked by administrator." };
  }
  if (!user.email) {
    return {
      success: false,
      error: "No email address is configured on this account. Contact Super Admin.",
    };
  }

  const settings = await getCommunicationSettings();
  if (!settings.smtpHost || !settings.smtpUser || !settings.smtpPass) {
    return {
      success: false,
      error: "SMTP Mail Server is not configured yet. Configure SMTP in Inquiries → Mail Setup.",
    };
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const record: StoredOtp = {
    userId: user.id,
    username: user.username,
    email: user.email,
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  };

  memoryOtpCache = [
    record,
    ...memoryOtpCache.filter((o) => o.userId !== user.id),
  ];

  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db
        .collection("password_reset_otps")
        .updateOne({ userId: user.id }, { $set: record }, { upsert: true });
    }
  } catch {
    // Silent fallback
  }

  try {
    const transporter = nodemailer.createTransport({
      host: settings.smtpHost,
      port: Number(settings.smtpPort || 587),
      secure: Boolean(settings.smtpSecure),
      auth: {
        user: settings.smtpUser,
        pass: settings.smtpPass,
      },
    });

    const fromAddr = settings.fromEmail || settings.smtpUser;
    await transporter.sendMail({
      from: `"${settings.fromName || "Gravity Studios"}" <${fromAddr}>`,
      to: user.email,
      subject: `Password Reset OTP: ${otp} — Gravity Studios Admin`,
      text: `Hi ${user.fullName || user.username},\n\nYour Gravity Studios Admin password reset OTP is: ${otp}\n\nThis OTP expires in 10 minutes.\n\nIf you did not request this, please ignore this email.`,
    });

    const [local, domain] = user.email.split("@");
    const masked =
      local && domain
        ? `${local.slice(0, 2)}***@${domain}`
        : user.email;

    return { success: true, maskedEmail: masked };
  } catch (err) {
    return {
      success: false,
      error: (err as Error).message || "Failed to send OTP email via SMTP.",
    };
  }
}

export async function verifyOtpAndResetPassword(
  identifier: string,
  otpInput: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const needle = identifier.trim().toLowerCase();
  const otp = otpInput.trim();

  if (!needle || !otp || !newPassword) {
    return { success: false, error: "Username/email, OTP, and new password are required." };
  }
  if (newPassword.length < 6) {
    return { success: false, error: "New password must be at least 6 characters." };
  }

  const users = await loadStoredUsers();
  const user = users.find(
    (u) => u.username.toLowerCase() === needle || (u.email && u.email.toLowerCase() === needle)
  );
  if (!user) {
    return { success: false, error: "User not found." };
  }

  let storedOtp: StoredOtp | undefined = memoryOtpCache.find(
    (o) => o.userId === user.id
  );
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const doc = await db
        .collection("password_reset_otps")
        .findOne({ userId: user.id });
      if (doc) storedOtp = doc as any;
    }
  } catch {
    // Fallback to memory cache
  }

  if (!storedOtp || storedOtp.otp !== otp) {
    return { success: false, error: "Invalid OTP code." };
  }
  if (Date.now() > storedOtp.expiresAt) {
    return { success: false, error: "OTP has expired. Please request a new one." };
  }

  await updateAdminUserRecord(user.id, { password: newPassword });

  // Also sync `profiles` if primary super admin
  if (user.id === "user-super-admin") {
    try {
      const { db, isConnected } = await connectToDatabase();
      if (isConnected && db) {
        await db.collection("profiles").updateOne(
          { id: "active" },
          {
            $set: {
              passwordHash: hashPasscode(newPassword),
              updatedAt: new Date().toISOString(),
            },
          },
          { upsert: true }
        );
      }
    } catch {
      // Silent
    }
  }

  memoryOtpCache = memoryOtpCache.filter((o) => o.userId !== user.id);
  try {
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      await db.collection("password_reset_otps").deleteOne({ userId: user.id });
    }
  } catch {
    // Silent
  }

  return { success: true };
}

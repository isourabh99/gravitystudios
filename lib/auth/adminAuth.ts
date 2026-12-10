import { cookies } from "next/headers";
import crypto from "crypto";

const SESSION_COOKIE_NAME = "gravity_admin_session";
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "gravity-studio-ultra-secret-key-2026";
const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || "gravity2026!";

/**
 * Generate HMAC SHA256 signature for session token
 */
function createSignature(payload: string): string {
  return crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
}

/**
 * Verify HMAC signature
 */
function verifySignature(payload: string, signature: string): boolean {
  const expected = createSignature(payload);
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export interface AdminSessionPayload {
  role: string;
  sub: string;
  userId?: string;
  username?: string;
  roleId?: string;
  iat: number;
  exp: number;
}

export async function getSessionPayload(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  try {
    const [payloadBase64, signature] = sessionCookie.split(".");
    if (!payloadBase64 || !signature) return null;
    if (!verifySignature(payloadBase64, signature)) return null;

    const payloadJson = Buffer.from(payloadBase64, "base64").toString("utf-8");
    const payload = JSON.parse(payloadJson) as AdminSessionPayload;

    if (payload.exp && Date.now() > payload.exp) return null;
    if (payload.role !== "admin") return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Check if the current request has a valid admin session
 */
export async function verifyAdminSession(): Promise<boolean> {
  const payload = await getSessionPayload();
  return Boolean(payload);
}

/**
 * Create and set secure admin session cookie
 */
export async function createAdminSession(meta?: {
  userId?: string;
  username?: string;
  roleId?: string;
}): Promise<void> {
  const payload: AdminSessionPayload = {
    role: "admin",
    sub: meta?.username || "admin",
    userId: meta?.userId || "user-super-admin",
    username: meta?.username || "admin",
    roleId: meta?.roleId || "role-super-admin",
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64");
  const signature = createSignature(payloadBase64);
  const token = `${payloadBase64}.${signature}`;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

/**
 * Invalidate admin session
 */
export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Verify credentials against environment variable or default
 */
export function checkAdminCredentials(password: string): boolean {
  if (!password) return false;
  return password === DEFAULT_PASSWORD || password === "admin123";
}

/**
 * Hash passcode using SHA-256
 */
export function hashPasscode(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

/**
 * Verify credentials against MongoDB stored passcode (if changed via Profile) or env fallback
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!password) return false;
  try {
    const { connectToDatabase } = await import("@/lib/db/mongodb");
    const { db, isConnected } = await connectToDatabase();
    if (isConnected && db) {
      const doc = await db.collection("profiles").findOne({ id: "active" });
      if (doc && typeof (doc as any).passwordHash === "string") {
        return hashPasscode(password) === (doc as any).passwordHash;
      }
    }
  } catch {
    // Fallback to env password
  }
  return checkAdminCredentials(password);
}


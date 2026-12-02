import crypto from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { getStorageMode, getUpstashCredentials, upstashPipeline } from "@/lib/redis";

export type UserRole = "user" | "admin";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: number;
  lastLoginAt: number;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: number;
  lastLoginAt: number;
}

export const USER_SESSION_COOKIE = "anydo_user_session";
export const USER_UI_COOKIE = "anydo_user_ui";
const USER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

const REDIS_USERS_DATA = "anydo:users:data";
const REDIS_USERS_INDEX = "anydo:users:index";
const LOCAL_USERS_FILE = path.join(process.cwd(), ".data", "users.json");
const memoryUsers = new Map<string, StoredUser>();

function getUserSigningSecret(): string {
  const base =
    (process.env.AUTH_SECRET ?? process.env.ADMIN_ANALYTICS_PASSWORD ?? "anydo-default-secret").trim();
  return crypto.createHash("sha256").update(`anydo-user-auth:${base}`).digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export function createUserSessionToken(user: PublicUser, nowMs = Date.now()): string {
  const exp = Math.floor(nowMs / 1000) + USER_SESSION_TTL_SECONDS;
  const payload = Buffer.from(
    JSON.stringify({ id: user.id, email: user.email, name: user.name, role: user.role, exp }),
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getUserSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyUserSessionToken(
  token: string | undefined,
  nowMs = Date.now(),
): { id: string; email: string; name: string; role: UserRole } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getUserSigningSecret())
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      id?: string;
      email?: string;
      name?: string;
      role?: UserRole;
      exp?: number;
    };
    if (
      !decoded.id ||
      !decoded.email ||
      !decoded.name ||
      !decoded.exp ||
      decoded.exp < Math.floor(nowMs / 1000)
    ) {
      return null;
    }
    return {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role === "admin" ? "admin" : "user",
    };
  } catch {
    return null;
  }
}

export async function getCurrentUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_SESSION_COOKIE)?.value;
  return verifyUserSessionToken(token);
}

export function getUserCookieOptions() {
  return {
    name: USER_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: USER_SESSION_TTL_SECONDS,
  };
}

export function getUserUiCookieOptions() {
  return {
    name: USER_UI_COOKIE,
    httpOnly: false,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: USER_SESSION_TTL_SECONDS,
  };
}

export function encodeUserUiCookie(user: { name: string; email: string; role: UserRole }): string {
  return Buffer.from(
    JSON.stringify({ name: user.name, email: user.email, role: user.role }),
    "utf8",
  ).toString("base64url");
}

async function readLocalUsers(): Promise<StoredUser[]> {
  try {
    const raw = await readFile(LOCAL_USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalUsers(users: StoredUser[]): Promise<void> {
  await mkdir(path.dirname(LOCAL_USERS_FILE), { recursive: true });
  await writeFile(LOCAL_USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function findUserByEmail(rawEmail: string): Promise<StoredUser | null> {
  const email = rawEmail.trim().toLowerCase();
  const creds = getUpstashCredentials();

  if (creds) {
    const res = await upstashPipeline(creds, [["HGET", REDIS_USERS_DATA, email]]);
    const raw = res[0]?.result;
    if (typeof raw === "string" && raw) {
      try {
        return JSON.parse(raw) as StoredUser;
      } catch {
        return null;
      }
    }
    return null;
  }

  if (getStorageMode() === "memory") {
    return memoryUsers.get(email) ?? null;
  }

  const users = await readLocalUsers();
  return users.find((u) => u.email === email) ?? null;
}

export async function saveUser(user: StoredUser): Promise<StoredUser> {
  const email = user.email.trim().toLowerCase();
  const normalized: StoredUser = { ...user, email };
  const creds = getUpstashCredentials();

  if (creds) {
    await upstashPipeline(creds, [
      ["HSET", REDIS_USERS_DATA, email, JSON.stringify(normalized)],
      ["ZADD", REDIS_USERS_INDEX, normalized.createdAt, email],
    ]);
    return normalized;
  }

  if (getStorageMode() === "memory") {
    memoryUsers.set(email, normalized);
    return normalized;
  }

  const users = await readLocalUsers();
  const idx = users.findIndex((u) => u.email === email);
  if (idx >= 0) users[idx] = normalized;
  else users.unshift(normalized);
  await writeLocalUsers(users);
  return normalized;
}

export async function listAllUsers(): Promise<PublicUser[]> {
  const creds = getUpstashCredentials();

  if (creds) {
    const idsRes = await upstashPipeline(creds, [["ZREVRANGE", REDIS_USERS_INDEX, 0, 499]]);
    const emails = Array.isArray(idsRes[0]?.result) ? (idsRes[0].result as string[]) : [];
    if (emails.length === 0) return [];

    const dataRes = await upstashPipeline(creds, [["HMGET", REDIS_USERS_DATA, ...emails]]);
    const rawRows = Array.isArray(dataRes[0]?.result)
      ? (dataRes[0].result as Array<string | null>)
      : [];

    const result: PublicUser[] = [];
    for (const row of rawRows) {
      if (typeof row === "string" && row) {
        try {
          result.push(toPublicUser(JSON.parse(row) as StoredUser));
        } catch {
          // Skip malformed rows
        }
      }
    }
    return result.sort((a, b) => b.createdAt - a.createdAt);
  }

  if (getStorageMode() === "memory") {
    return Array.from(memoryUsers.values())
      .map(toPublicUser)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  const users = await readLocalUsers();
  return users.map(toPublicUser).sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteUserByEmail(rawEmail: string): Promise<boolean> {
  const email = rawEmail.trim().toLowerCase();
  const creds = getUpstashCredentials();

  if (creds) {
    await upstashPipeline(creds, [
      ["HDEL", REDIS_USERS_DATA, email],
      ["ZREM", REDIS_USERS_INDEX, email],
    ]);
    return true;
  }

  if (getStorageMode() === "memory") {
    return memoryUsers.delete(email);
  }

  const users = await readLocalUsers();
  const filtered = users.filter((u) => u.email !== email);
  await writeLocalUsers(filtered);
  return filtered.length !== users.length;
}

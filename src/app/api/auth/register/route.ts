import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  createUserSessionToken,
  encodeUserUiCookie,
  findUserByEmail,
  getUserCookieOptions,
  getUserUiCookieOptions,
  hashPassword,
  saveUser,
  toPublicUser,
} from "@/lib/user-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Numele trebuie să aibă între 2 și 80 de caractere." },
        { status: 400 },
      );
    }

    if (!EMAIL_REGEX.test(email) || email.length > 160) {
      return NextResponse.json({ error: "Adresa de email nu este validă." }, { status: 400 });
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "Parola trebuie să aibă cel puțin 8 caractere." },
        { status: 400 },
      );
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "Există deja un cont cu această adresă de email." },
        { status: 409 },
      );
    }

    const now = Date.now();
    const stored = await saveUser({
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash: hashPassword(password),
      role: "user",
      createdAt: now,
      lastLoginAt: now,
    });

    const publicUser = toPublicUser(stored);
    const token = createUserSessionToken(publicUser, now);

    const response = NextResponse.json({ ok: true, user: publicUser }, { status: 201 });
    response.cookies.set({
      ...getUserCookieOptions(),
      value: token,
    });
    response.cookies.set({
      ...getUserUiCookieOptions(),
      value: encodeUserUiCookie(publicUser),
    });

    return response;
  } catch (error) {
    console.error("[auth/register] error:", error);
    return NextResponse.json({ error: "Eroare la crearea contului." }, { status: 500 });
  }
}

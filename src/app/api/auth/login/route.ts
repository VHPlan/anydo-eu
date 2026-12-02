import { NextResponse, type NextRequest } from "next/server";
import { getAdminUiCookieOptions } from "@/lib/admin-auth";
import {
  createUserSessionToken,
  encodeUserUiCookie,
  findUserByEmail,
  getUserCookieOptions,
  getUserUiCookieOptions,
  saveUser,
  toPublicUser,
  verifyPassword,
} from "@/lib/user-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
    };

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Introdu emailul și parola." },
        { status: 400 },
      );
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Email sau parolă incorectă." },
        { status: 401 },
      );
    }

    const now = Date.now();
    const updated = await saveUser({ ...user, lastLoginAt: now });
    const publicUser = toPublicUser(updated);
    const token = createUserSessionToken(publicUser, now);

    const response = NextResponse.json({ ok: true, user: publicUser });
    response.cookies.set({
      ...getUserCookieOptions(),
      value: token,
    });
    response.cookies.set({
      ...getUserUiCookieOptions(),
      value: encodeUserUiCookie(publicUser),
    });

    if (publicUser.role === "admin") {
      response.cookies.set({
        ...getAdminUiCookieOptions(),
        value: "1",
      });
    }

    return response;
  } catch (error) {
    console.error("[auth/login] error:", error);
    return NextResponse.json({ error: "Eroare la autentificare." }, { status: 500 });
  }
}

import { NextResponse, type NextRequest } from "next/server";
import {
  createUserSessionToken,
  encodeUserUiCookie,
  findUserByEmail,
  getCurrentUserSession,
  getUserCookieOptions,
  getUserUiCookieOptions,
  hashPassword,
  saveUser,
  toPublicUser,
  verifyPassword,
} from "@/lib/user-auth";
import { listInquiries, listStudioProjects } from "@/lib/studio-projects";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentUserSession();
  if (!session) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const stored = await findUserByEmail(session.email);
    if (!stored) {
      return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 404 });
    }

    const [allProjects, allInquiries] = await Promise.all([
      listStudioProjects(),
      listInquiries(),
    ]);

    const emailLower = stored.email.toLowerCase();
    const myProjects = allProjects.filter(
      (p) => p.clientEmail.trim().toLowerCase() === emailLower,
    );
    const myInquiries = allInquiries.filter(
      (i) => i.email.trim().toLowerCase() === emailLower,
    );

    return NextResponse.json(
      {
        user: toPublicUser(stored),
        projects: myProjects,
        inquiries: myInquiries,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[auth/profile GET] error:", error);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getCurrentUserSession();
  if (!session) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const stored = await findUserByEmail(session.email);
    if (!stored) {
      return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 404 });
    }

    const body = (await request.json()) as {
      name?: unknown;
      currentPassword?: unknown;
      newPassword?: unknown;
    };

    let nextName = stored.name;
    if (typeof body.name === "string") {
      const trimmed = body.name.trim();
      if (trimmed.length < 2 || trimmed.length > 80) {
        return NextResponse.json(
          { error: "Numele trebuie să aibă între 2 și 80 de caractere." },
          { status: 400 },
        );
      }
      nextName = trimmed;
    }

    let nextPasswordHash = stored.passwordHash;
    if (typeof body.newPassword === "string" && body.newPassword.length > 0) {
      const currentPassword =
        typeof body.currentPassword === "string" ? body.currentPassword : "";
      if (!verifyPassword(currentPassword, stored.passwordHash)) {
        return NextResponse.json(
          { error: "Parola curentă este incorectă." },
          { status: 400 },
        );
      }
      if (body.newPassword.length < 8 || body.newPassword.length > 128) {
        return NextResponse.json(
          { error: "Parola nouă trebuie să aibă cel puțin 8 caractere." },
          { status: 400 },
        );
      }
      nextPasswordHash = hashPassword(body.newPassword);
    }

    const updated = await saveUser({
      ...stored,
      name: nextName,
      passwordHash: nextPasswordHash,
    });

    const publicUser = toPublicUser(updated);
    const token = createUserSessionToken(publicUser);

    const response = NextResponse.json({ ok: true, user: publicUser });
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
    console.error("[auth/profile PATCH] error:", error);
    return NextResponse.json({ error: "Eroare la actualizarea profilului." }, { status: 500 });
  }
}

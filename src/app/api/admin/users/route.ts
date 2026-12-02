import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteUserByEmail,
  findUserByEmail,
  listAllUsers,
  saveUser,
  toPublicUser,
  type UserRole,
} from "@/lib/user-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const users = await listAllUsers();
    return NextResponse.json({ users }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[admin/users GET] error:", error);
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { email?: unknown; role?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const role: UserRole | null =
      body.role === "admin" || body.role === "user" ? body.role : null;

    if (!email || !role) {
      return NextResponse.json({ error: "Invalid user update" }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updated = await saveUser({ ...existing, role });
    return NextResponse.json({ ok: true, user: toPublicUser(updated) });
  } catch (error) {
    console.error("[admin/users PATCH] error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const email = request.nextUrl.searchParams.get("email")?.trim().toLowerCase() ?? "";
    if (!email) {
      return NextResponse.json({ error: "Missing email" }, { status: 400 });
    }
    await deleteUserByEmail(email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/users DELETE] error:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}

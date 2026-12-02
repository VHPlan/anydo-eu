import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  listInquiries,
  updateInquiryStatus,
  type InquiryStatus,
} from "@/lib/studio-projects";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set<InquiryStatus>([
  "new",
  "contacted",
  "converted",
  "archived",
]);

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const inquiries = await listInquiries();
    return NextResponse.json({ inquiries }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[admin/inquiries GET] error:", error);
    return NextResponse.json({ error: "Failed to load inquiries" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { id?: unknown; status?: unknown };
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const status = body.status as InquiryStatus;

    if (!id || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid inquiry update" }, { status: 400 });
    }

    const updated = await updateInquiryStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, inquiry: updated });
  } catch (error) {
    console.error("[admin/inquiries PATCH] error:", error);
    return NextResponse.json({ error: "Failed to update inquiry" }, { status: 500 });
  }
}

import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteStudioProject,
  getStudioProject,
  listStudioProjects,
  saveStudioProject,
  type ProjectPriority,
  type ProjectStatus,
  type ProjectTask,
  type StudioProject,
} from "@/lib/studio-projects";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set<ProjectStatus>([
  "lead",
  "in_progress",
  "review",
  "completed",
  "paused",
]);
const ALLOWED_PRIORITIES = new Set<ProjectPriority>(["low", "medium", "high"]);

function sanitizeTasks(raw: unknown): ProjectTask[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim().slice(0, 64) : crypto.randomUUID(),
      title: typeof item.title === "string" ? item.title.trim().slice(0, 160) : "",
      done: Boolean(item.done),
    }))
    .filter((t) => t.title.length > 0)
    .slice(0, 50);
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const projects = await listStudioProjects();
    return NextResponse.json({ projects }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[admin/projects GET] error:", error);
    return NextResponse.json({ error: "Failed to load projects" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 140) : "";
    const client = typeof body.client === "string" ? body.client.trim().slice(0, 120) : "";
    const clientEmail =
      typeof body.clientEmail === "string" ? body.clientEmail.trim().slice(0, 160) : "";
    const status: ProjectStatus = ALLOWED_STATUSES.has(body.status as ProjectStatus)
      ? (body.status as ProjectStatus)
      : "in_progress";
    const priority: ProjectPriority = ALLOWED_PRIORITIES.has(body.priority as ProjectPriority)
      ? (body.priority as ProjectPriority)
      : "medium";
    const budget = typeof body.budget === "string" ? body.budget.trim().slice(0, 60) : "";
    const deadline = typeof body.deadline === "string" ? body.deadline.trim().slice(0, 40) : "";
    const progress =
      typeof body.progress === "number" && Number.isFinite(body.progress)
        ? Math.max(0, Math.min(100, Math.round(body.progress)))
        : 0;
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : "";
    const tasks = sanitizeTasks(body.tasks);

    if (name.length < 2) {
      return NextResponse.json({ error: "Numele proiectului este obligatoriu." }, { status: 400 });
    }

    const now = Date.now();
    const project: StudioProject = {
      id: crypto.randomUUID(),
      name,
      client: client || "Intern / ANYDO",
      clientEmail,
      status,
      priority,
      budget,
      deadline,
      progress,
      notes,
      tasks,
      createdAt: now,
      updatedAt: now,
    };

    await saveStudioProject(project);
    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (error) {
    console.error("[admin/projects POST] error:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json({ error: "Missing project id" }, { status: 400 });
    }

    const existing = await getStudioProject(id);
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const updated: StudioProject = {
      ...existing,
      name:
        typeof body.name === "string" && body.name.trim().length >= 2
          ? body.name.trim().slice(0, 140)
          : existing.name,
      client:
        typeof body.client === "string" ? body.client.trim().slice(0, 120) : existing.client,
      clientEmail:
        typeof body.clientEmail === "string"
          ? body.clientEmail.trim().slice(0, 160)
          : existing.clientEmail,
      status: ALLOWED_STATUSES.has(body.status as ProjectStatus)
        ? (body.status as ProjectStatus)
        : existing.status,
      priority: ALLOWED_PRIORITIES.has(body.priority as ProjectPriority)
        ? (body.priority as ProjectPriority)
        : existing.priority,
      budget:
        typeof body.budget === "string" ? body.budget.trim().slice(0, 60) : existing.budget,
      deadline:
        typeof body.deadline === "string" ? body.deadline.trim().slice(0, 40) : existing.deadline,
      progress:
        typeof body.progress === "number" && Number.isFinite(body.progress)
          ? Math.max(0, Math.min(100, Math.round(body.progress)))
          : existing.progress,
      notes: typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : existing.notes,
      tasks: body.tasks !== undefined ? sanitizeTasks(body.tasks) : existing.tasks,
      updatedAt: Date.now(),
    };

    await saveStudioProject(updated);
    return NextResponse.json({ ok: true, project: updated });
  } catch (error) {
    console.error("[admin/projects PATCH] error:", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";
    if (!id) {
      return NextResponse.json({ error: "Missing project id" }, { status: 400 });
    }
    await deleteStudioProject(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/projects DELETE] error:", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}

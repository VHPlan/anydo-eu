import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStorageMode, getUpstashCredentials, upstashPipeline } from "@/lib/redis";

export type ProjectStatus = "lead" | "in_progress" | "review" | "completed" | "paused";
export type ProjectPriority = "low" | "medium" | "high";

export interface ProjectTask {
  id: string;
  title: string;
  done: boolean;
}

export interface StudioProject {
  id: string;
  name: string;
  client: string;
  clientEmail: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  budget: string;
  deadline: string;
  progress: number;
  notes: string;
  tasks: ProjectTask[];
  createdAt: number;
  updatedAt: number;
}

export type InquiryStatus = "new" | "contacted" | "converted" | "archived";

export interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  services: string[];
  budget: string;
  timeline: string;
  message: string;
  locale: string;
  status: InquiryStatus;
  createdAt: number;
}

const REDIS_PROJECTS_DATA = "anydo:projects:data";
const REDIS_PROJECTS_INDEX = "anydo:projects:index";
const REDIS_INQUIRIES_DATA = "anydo:inquiries:data";
const REDIS_INQUIRIES_INDEX = "anydo:inquiries:index";

const LOCAL_PROJECTS_FILE = path.join(process.cwd(), ".data", "projects.json");
const LOCAL_INQUIRIES_FILE = path.join(process.cwd(), ".data", "inquiries.json");

const memoryProjects = new Map<string, StudioProject>();
const memoryInquiries = new Map<string, StoredInquiry>();

async function readJsonFile<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

async function writeJsonFile<T>(filePath: string, data: T[]): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

// -----------------------------------------------------------------------------
// Studio Projects CRUD
// -----------------------------------------------------------------------------
export async function listStudioProjects(): Promise<StudioProject[]> {
  const creds = getUpstashCredentials();

  if (creds) {
    const idsRes = await upstashPipeline(creds, [["ZREVRANGE", REDIS_PROJECTS_INDEX, 0, 299]]);
    const ids = Array.isArray(idsRes[0]?.result) ? (idsRes[0].result as string[]) : [];
    if (ids.length === 0) return [];

    const dataRes = await upstashPipeline(creds, [["HMGET", REDIS_PROJECTS_DATA, ...ids]]);
    const rows = Array.isArray(dataRes[0]?.result)
      ? (dataRes[0].result as Array<string | null>)
      : [];

    const projects: StudioProject[] = [];
    for (const row of rows) {
      if (typeof row === "string" && row) {
        try {
          projects.push(JSON.parse(row) as StudioProject);
        } catch {
          // Skip malformed
        }
      }
    }
    return projects.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  if (getStorageMode() === "memory") {
    return Array.from(memoryProjects.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  const projects = await readJsonFile<StudioProject>(LOCAL_PROJECTS_FILE);
  return projects.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getStudioProject(id: string): Promise<StudioProject | null> {
  const creds = getUpstashCredentials();

  if (creds) {
    const res = await upstashPipeline(creds, [["HGET", REDIS_PROJECTS_DATA, id]]);
    const raw = res[0]?.result;
    if (typeof raw === "string" && raw) {
      try {
        return JSON.parse(raw) as StudioProject;
      } catch {
        return null;
      }
    }
    return null;
  }

  if (getStorageMode() === "memory") {
    return memoryProjects.get(id) ?? null;
  }

  const projects = await readJsonFile<StudioProject>(LOCAL_PROJECTS_FILE);
  return projects.find((p) => p.id === id) ?? null;
}

export async function saveStudioProject(project: StudioProject): Promise<StudioProject> {
  const creds = getUpstashCredentials();

  if (creds) {
    await upstashPipeline(creds, [
      ["HSET", REDIS_PROJECTS_DATA, project.id, JSON.stringify(project)],
      ["ZADD", REDIS_PROJECTS_INDEX, project.updatedAt, project.id],
    ]);
    return project;
  }

  if (getStorageMode() === "memory") {
    memoryProjects.set(project.id, project);
    return project;
  }

  const projects = await readJsonFile<StudioProject>(LOCAL_PROJECTS_FILE);
  const idx = projects.findIndex((p) => p.id === project.id);
  if (idx >= 0) projects[idx] = project;
  else projects.unshift(project);
  await writeJsonFile(LOCAL_PROJECTS_FILE, projects);
  return project;
}

export async function deleteStudioProject(id: string): Promise<boolean> {
  const creds = getUpstashCredentials();

  if (creds) {
    await upstashPipeline(creds, [
      ["HDEL", REDIS_PROJECTS_DATA, id],
      ["ZREM", REDIS_PROJECTS_INDEX, id],
    ]);
    return true;
  }

  if (getStorageMode() === "memory") {
    return memoryProjects.delete(id);
  }

  const projects = await readJsonFile<StudioProject>(LOCAL_PROJECTS_FILE);
  const filtered = projects.filter((p) => p.id !== id);
  await writeJsonFile(LOCAL_PROJECTS_FILE, filtered);
  return filtered.length !== projects.length;
}

// -----------------------------------------------------------------------------
// Project Inquiries Store (populated automatically by /api/contact)
// -----------------------------------------------------------------------------
export async function saveInquiry(inquiry: StoredInquiry): Promise<StoredInquiry> {
  const creds = getUpstashCredentials();

  if (creds) {
    await upstashPipeline(creds, [
      ["HSET", REDIS_INQUIRIES_DATA, inquiry.id, JSON.stringify(inquiry)],
      ["ZADD", REDIS_INQUIRIES_INDEX, inquiry.createdAt, inquiry.id],
    ]);
    return inquiry;
  }

  if (getStorageMode() === "memory") {
    memoryInquiries.set(inquiry.id, inquiry);
    return inquiry;
  }

  const list = await readJsonFile<StoredInquiry>(LOCAL_INQUIRIES_FILE);
  const idx = list.findIndex((i) => i.id === inquiry.id);
  if (idx >= 0) list[idx] = inquiry;
  else list.unshift(inquiry);
  await writeJsonFile(LOCAL_INQUIRIES_FILE, list);
  return inquiry;
}

export async function listInquiries(): Promise<StoredInquiry[]> {
  const creds = getUpstashCredentials();

  if (creds) {
    const idsRes = await upstashPipeline(creds, [["ZREVRANGE", REDIS_INQUIRIES_INDEX, 0, 299]]);
    const ids = Array.isArray(idsRes[0]?.result) ? (idsRes[0].result as string[]) : [];
    if (ids.length === 0) return [];

    const dataRes = await upstashPipeline(creds, [["HMGET", REDIS_INQUIRIES_DATA, ...ids]]);
    const rows = Array.isArray(dataRes[0]?.result)
      ? (dataRes[0].result as Array<string | null>)
      : [];

    const inquiries: StoredInquiry[] = [];
    for (const row of rows) {
      if (typeof row === "string" && row) {
        try {
          inquiries.push(JSON.parse(row) as StoredInquiry);
        } catch {
          // Skip malformed
        }
      }
    }
    return inquiries.sort((a, b) => b.createdAt - a.createdAt);
  }

  if (getStorageMode() === "memory") {
    return Array.from(memoryInquiries.values()).sort((a, b) => b.createdAt - a.createdAt);
  }

  const list = await readJsonFile<StoredInquiry>(LOCAL_INQUIRIES_FILE);
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<StoredInquiry | null> {
  const list = await listInquiries();
  const target = list.find((item) => item.id === id);
  if (!target) return null;
  const updated: StoredInquiry = { ...target, status };
  await saveInquiry(updated);
  return updated;
}

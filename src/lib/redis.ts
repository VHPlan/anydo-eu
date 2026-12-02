export type StorageMode = "upstash" | "local" | "memory";

export function getUpstashCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.KV_REST_API_URL ??
    ""
  )
    .trim()
    .replace(/\/$/, "");
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.KV_REST_API_TOKEN ??
    ""
  ).trim();

  if (!url || !token) return null;
  return { url, token };
}

export function getStorageMode(): StorageMode {
  if (getUpstashCredentials()) return "upstash";
  if (process.env.VERCEL) return "memory";
  return "local";
}

export async function upstashPipeline(
  creds: { url: string; token: string },
  commands: unknown[][],
): Promise<Array<{ result: unknown; error?: string }>> {
  const response = await fetch(`${creds.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Upstash pipeline failed with HTTP ${response.status}`);
  }

  return (await response.json()) as Array<{ result: unknown; error?: string }>;
}

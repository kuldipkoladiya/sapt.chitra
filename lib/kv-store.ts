const KV_KEY = "saptchitra:site-media:v1";

interface KvEnv {
  url: string;
  token: string;
}

function getKvEnv(): KvEnv | null {
  const url =
    process.env.KV_REST_API_URL?.trim() ||
    process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token =
    process.env.KV_REST_API_TOKEN?.trim() ||
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export function isKvConfigured(): boolean {
  return getKvEnv() !== null;
}

export async function readConfigFromKv(): Promise<unknown | null> {
  const env = getKvEnv();
  if (!env) return null;

  const res = await fetch(`${env.url}/get/${encodeURIComponent(KV_KEY)}`, {
    headers: { Authorization: `Bearer ${env.token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`KV read failed (${res.status})`);
  }

  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return null;
  return JSON.parse(data.result);
}

export async function writeConfigToKv(jsonText: string): Promise<void> {
  const env = getKvEnv();
  if (!env) {
    throw new Error("KV / Upstash Redis is not configured.");
  }

  const res = await fetch(`${env.url}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["SET", KV_KEY, jsonText]),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`KV write failed: ${errText}`);
  }
}

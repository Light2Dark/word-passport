import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";

import { writeAtomically } from "./write-atomically";

const USER_AGENT = "word-passport-content-pipeline/0.1 (local content tooling)";

/** GET a URL once and keep the response on disk so repeated runs stay offline and polite. */
export async function fetchCachedText(
  url: string,
  cachePath: string,
  refresh: boolean,
): Promise<string> {
  if (!refresh) {
    const cached = await readTextIfPresent(cachePath);
    if (cached !== null) {
      return cached;
    }
  }

  const response = await fetch(url, {
    headers: { "user-agent": USER_AGENT, accept: "text/html,application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`GET ${url} failed with HTTP ${String(response.status)}`);
  }
  const text = await response.text();

  await mkdir(path.dirname(cachePath), { recursive: true });
  await writeAtomically(cachePath, text);
  return text;
}

async function readTextIfPresent(filePath: string): Promise<string | null> {
  try {
    return await readFile(filePath, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

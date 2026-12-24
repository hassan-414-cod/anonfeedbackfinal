/**
 * Browser-side client for the app's own API routes (app/api/**).
 * Errors carry the server's `code` and a user-facing `message`.
 */

export class ApiClientError extends Error {
  code: string;
  status: number;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function parse(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = data?.error;
    throw new ApiClientError(res.status, e?.code || "error", e?.message || "Something went wrong. Try again.");
  }
  return data;
}

/** Sample-data mode for frontend work without the backend (NEXT_PUBLIC_MOCK_API=1). */
export const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_API === "1";

/**
 * The live site before it has a backend (see next.config.mjs): everyone sees the sample projects,
 * even logged out. "Try the sample account" makes them editable, saved only in that person's browser.
 * Real sign-up and login stay closed, so nobody types a real password into a demo.
 */
export const SAMPLE_PREVIEW = !MOCK_MODE && process.env.NEXT_PUBLIC_SAMPLE_PROJECTS === "1";

const notOpenYet = () =>
  new ApiClientError(503, "preview", "Accounts aren't open yet. Use \"Try the sample account\" to look around.");

async function viaMock<T>(path: string, method: string, body?: unknown): Promise<T> {
  const { mockApi, MockError } = await import("@/mocks/api");
  try {
    return await mockApi(path, method, body);
  } catch (e) {
    if (e instanceof MockError) throw new ApiClientError(e.status, e.code, e.message);
    throw e;
  }
}

export async function api<T = any>(path: string, init?: { method?: string; json?: unknown }): Promise<T> {
  if (SAMPLE_PREVIEW && /^\/auth\/(signup|login|password-reset)/.test(path)) throw notOpenYet();
  if (MOCK_MODE || SAMPLE_PREVIEW) {
    return viaMock<T>(path, init?.method || (init?.json !== undefined ? "POST" : "GET"), init?.json);
  }
  const res = await fetch(`/api${path}`, {
    method: init?.method || (init?.json !== undefined ? "POST" : "GET"),
    credentials: "same-origin",
    cache: "no-store",
    headers: init?.json !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init?.json !== undefined ? JSON.stringify(init.json) : undefined,
  });
  return parse(res);
}

/** Multipart upload with progress (fetch can't report upload progress). */
export function upload<T = any>(path: string, form: FormData, onProgress?: (pct: number) => void): Promise<T> {
  if (MOCK_MODE || SAMPLE_PREVIEW) {
    onProgress?.(100);
    return viaMock<T>(path, "POST", Object.fromEntries(form.entries()));
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api${path}`);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onerror = () => reject(new ApiClientError(0, "auth/network-request-failed", "Network error. Check your connection."));
    xhr.onload = () => {
      const data = xhr.response || {};
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new ApiClientError(xhr.status, data?.error?.code || "error", data?.error?.message || "Upload failed. Try again."));
    };
    xhr.send(form);
  });
}

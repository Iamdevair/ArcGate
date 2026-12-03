import type { HttpMethod, PreflightResult } from "@arcgate/shared";

export interface PreflightOptions {
  originUrl: string;
  method: HttpMethod;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Automated Origin-Lock Preflight Check:
 * Probes the creator's exact origin URL and HTTP method WITHOUT `x-arcgate-secret`.
 * - 2xx -> BLOCKED (origin is accidentally exposed; activation must fail closed)
 * - 401 / 403 -> PASSED (origin rejects unauthenticated direct calls)
 * - 404 / 405 / 5xx / network error -> WARNING (wrong method/path or origin down)
 */
export async function runOriginLockPreflight(
  opts: PreflightOptions
): Promise<PreflightResult> {
  const {
    originUrl,
    method,
    timeoutMs = 5000,
    fetchImpl = fetch,
  } = opts;

  const checkedAt = new Date().toISOString();

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(originUrl);
  } catch {
    return {
      status: "warning",
      httpStatus: null,
      checkedUrl: originUrl,
      method,
      reason: "Invalid origin URL format.",
      checkedAt,
    };
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return {
      status: "warning",
      httpStatus: null,
      checkedUrl: originUrl,
      method,
      reason: "Origin URL must use http:// or https://.",
      checkedAt,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const hasBody = method === "POST" || method === "PUT" || method === "PATCH";
    const res = await fetchImpl(originUrl, {
      method,
      headers: {
        "user-agent": "ArcGate-OriginLock-Preflight/1.0",
        ...(hasBody ? { "content-type": "application/json" } : {}),
      },
      ...(hasBody ? { body: "{}" } : {}),
      redirect: "manual",
      signal: controller.signal,
    });

    if (res.status >= 200 && res.status < 300) {
      return {
        status: "blocked",
        httpStatus: res.status,
        checkedUrl: originUrl,
        method,
        reason: `Origin responded HTTP ${res.status} without x-arcgate-secret. Activation blocked until origin rejects unauthenticated requests (401/403).`,
        checkedAt,
      };
    }

    if (res.status === 401 || res.status === 403) {
      return {
        status: "passed",
        httpStatus: res.status,
        checkedUrl: originUrl,
        method,
        reason: `Origin rejected unauthenticated ${method} probe with HTTP ${res.status}. Origin-Lock verified.`,
        checkedAt,
      };
    }

    return {
      status: "warning",
      httpStatus: res.status,
      checkedUrl: originUrl,
      method,
      reason: `Origin returned HTTP ${res.status} for unauthenticated ${method} probe. Confirm the route path/method and that it enforces x-arcgate-secret.`,
      checkedAt,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    return {
      status: "warning",
      httpStatus: null,
      checkedUrl: originUrl,
      method,
      reason: `Preflight probe failed to reach origin: ${message}`,
      checkedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}

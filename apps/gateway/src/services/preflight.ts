import type { HttpMethod, PreflightResult } from "@arcgate/shared";

export interface PreflightOptions {
  originUrl: string;
  method: HttpMethod;
  /** Optional header name & secret for Probe 2 (authenticated API authenticity verification) */
  authHeader?: string;
  authSecret?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * 2-Step Automated Origin Verification:
 * Probe 1 (Unauthenticated): Probes the exact URL + HTTP method WITHOUT auth.
 *   - 2xx -> BLOCKED (origin is open; anyone could bypass payment)
 *   - 401 / 403 -> Lock verified! Proceeds to Probe 2 if credentials are provided.
 *   - 404 / 405 / 5xx / network error -> WARNING.
 * Probe 2 (Authenticated, invisible to users): Calls WITH the creator's auth header & secret.
 *   - Confirms upstream returns 2xx AND real API JSON (blocks HTML marketing pages).
 *   - Extracts top-level JSON fields (`detectedFields`) to verify authenticity.
 */
export async function runOriginLockPreflight(
  opts: PreflightOptions
): Promise<PreflightResult> {
  const {
    originUrl,
    method,
    authHeader = "x-arcgate-secret",
    authSecret,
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
      reason: "Invalid URL format. Paste a full http:// or https:// API link.",
      checkedAt,
    };
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return {
      status: "warning",
      httpStatus: null,
      checkedUrl: originUrl,
      method,
      reason: "Link must start with http:// or https://.",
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
        "user-agent": "ArcGate-Verifier/1.0",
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
        reason: `This link responded HTTP ${res.status} without authentication. Protect it first so visitors cannot bypass payment.`,
        checkedAt,
        verifiedApi: false,
      };
    }

    if (res.status !== 401 && res.status !== 403) {
      return {
        status: "warning",
        httpStatus: res.status,
        checkedUrl: originUrl,
        method,
        reason: `Link returned HTTP ${res.status} during check. Verify the URL and HTTP method.`,
        checkedAt,
        verifiedApi: false,
      };
    }

    // Probe 1 passed (401/403). Run Probe 2 if authSecret is provided.
    if (authSecret) {
      const authRes = await fetchImpl(originUrl, {
        method,
        headers: {
          "user-agent": "ArcGate-Verifier/1.0",
          [authHeader]: authSecret,
          ...(hasBody ? { "content-type": "application/json" } : {}),
        },
        ...(hasBody ? { body: "{}" } : {}),
        redirect: "manual",
        signal: controller.signal,
      });

      const contentType = (authRes.headers.get("content-type") ?? "").toLowerCase();
      const rawText = await authRes.text();

      if (contentType.includes("text/html") || rawText.trim().startsWith("<!DOCTYPE") || rawText.trim().startsWith("<html")) {
        return {
          status: "blocked",
          httpStatus: authRes.status,
          checkedUrl: originUrl,
          method,
          reason:
            "This link returned a webpage (HTML) instead of an API response. Paste a real JSON/data API endpoint.",
          checkedAt,
          verifiedApi: false,
          isJsonApi: false,
        };
      }

      if (authRes.status >= 200 && authRes.status < 300) {
        let isJsonApi = contentType.includes("application/json");
        let detectedFields: string[] = [];
        try {
          const parsed = JSON.parse(rawText) as unknown;
          isJsonApi = true;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            detectedFields = Object.keys(parsed as Record<string, unknown>).slice(0, 8);
          }
        } catch {
          // Non-JSON API (e.g. plain text or CSV) still allowed if not HTML
        }

        return {
          status: "passed",
          httpStatus: res.status,
          checkedUrl: originUrl,
          method,
          reason: isJsonApi
            ? `Verified locked JSON API (${detectedFields.length} fields detected).`
            : "Verified locked API endpoint.",
          checkedAt,
          verifiedApi: true,
          isJsonApi,
          detectedFields,
        };
      }

      if (authRes.status === 401 || authRes.status === 403) {
        return {
          status: "warning",
          httpStatus: authRes.status,
          checkedUrl: originUrl,
          method,
          reason: `Link is locked (${res.status}), but rejected the provided ${authHeader} key (${authRes.status}). Check your key or add the generated secret to your backend.`,
          checkedAt,
          verifiedApi: false,
        };
      }
    }

    return {
      status: "passed",
      httpStatus: res.status,
      checkedUrl: originUrl,
      method,
      reason: `Link rejected unauthenticated ${method} probe with HTTP ${res.status}. Protection verified.`,
      checkedAt,
      verifiedApi: false,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    return {
      status: "warning",
      httpStatus: null,
      checkedUrl: originUrl,
      method,
      reason: `Could not reach link: ${message}`,
      checkedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}

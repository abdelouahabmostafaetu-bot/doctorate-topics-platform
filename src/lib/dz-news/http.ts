/**
 * Resilient read-only HTTP GET client for Algerian university (.dz) servers.
 * Handles common .dz server quirks: missing intermediate TLS certs, IPv6 timeouts, and HTTP redirects.
 */
import http from "node:http";
import https from "node:https";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

function requestRaw(
  urlStr: string,
  opts: { timeoutMs: number; accept: string; insecureTls: boolean; maxBytes: number; redirects: number },
): Promise<{ status: number; contentType: string; body: Buffer }> {
  return new Promise((resolve, reject) => {
    let u: URL;
    try {
      u = new URL(urlStr);
    } catch (e) {
      return reject(e);
    }
    const isHttps = u.protocol === "https:";
    const mod = isHttps ? https : http;
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(hardTimer);
      fn();
    };
    const rawPath = (u.pathname + u.search).replace(/ /g, "%20");
    const req = mod.request(
      {
        hostname: u.hostname,
        port: u.port || (isHttps ? 443 : 80),
        path: rawPath,
        method: "GET",
        family: 4,
        timeout: opts.timeoutMs,
        headers: {
          "User-Agent": BROWSER_UA,
          Accept: opts.accept,
          "Accept-Language": "ar,fr;q=0.9,en;q=0.8",
        },
        ...(isHttps ? { rejectUnauthorized: !opts.insecureTls } : {}),
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const loc = res.headers.location;
        if (status >= 300 && status < 400 && loc && opts.redirects > 0) {
          res.resume();
          try {
            const next = new URL(loc, urlStr).toString();
            finish(() => requestRaw(next, { ...opts, redirects: opts.redirects - 1 }).then(resolve, reject));
          } catch (e) {
            finish(() => reject(e));
          }
          return;
        }
        const chunks: Buffer[] = [];
        let total = 0;
        res.on("data", (c: Buffer) => {
          total += c.length;
          if (total <= opts.maxBytes) chunks.push(c);
          else res.destroy();
        });
        res.on("end", () => {
          finish(() =>
            resolve({
              status,
              contentType: String(res.headers["content-type"] || ""),
              body: Buffer.concat(chunks),
            }),
          );
        });
        res.on("error", (e) => finish(() => reject(e)));
      },
    );
    const hardTimer = setTimeout(() => {
      req.destroy(new Error("timeout"));
      finish(() => reject(new Error("timeout")));
    }, opts.timeoutMs);
    req.on("timeout", () => {
      req.destroy(new Error("timeout"));
      finish(() => reject(new Error("timeout")));
    });
    req.on("error", (e) => finish(() => reject(e)));
    req.end();
  });
}

/** Fetch raw bytes (for PDFs/images), retrying with relaxed TLS only for .dz / university hosts if strict TLS fails. */
export async function dzGetBuffer(
  url: string,
  timeoutMs = 15_000,
  accept = "*/*",
  maxBytes = 7_500_000,
): Promise<{ status: number; contentType: string; body: Buffer }> {
  try {
    const r = await requestRaw(url, { timeoutMs, accept, insecureTls: false, maxBytes, redirects: 5 });
    if (r.status >= 200 && r.status < 300) return r;
    throw new Error(`HTTP ${r.status}`);
  } catch (err) {
    // Many Algerian .dz university servers ship incomplete intermediate TLS chains.
    if (/\.dz(\/|$|:)/i.test(url)) {
      const r = await requestRaw(url, { timeoutMs, accept, insecureTls: true, maxBytes, redirects: 5 });
      if (r.status >= 200 && r.status < 300) return r;
      throw new Error(`HTTP ${r.status}`);
    }
    throw err;
  }
}

export async function dzGetText(
  url: string,
  timeoutMs = 15_000,
  accept = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
): Promise<string> {
  const { body } = await dzGetBuffer(url, timeoutMs, accept, 3_500_000);
  return body.toString("utf8");
}

export async function dzGetJson<T>(url: string, timeoutMs = 15_000): Promise<T> {
  return JSON.parse(await dzGetText(url, timeoutMs, "application/json")) as T;
}

/** Pages intentionally available to anonymous visitors, without granting access to APIs or mutations. */
export function isPublicReadRequest(pathname: string, method: string): boolean {
  if (method !== "GET" && method !== "HEAD") return false;
  return (
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/privacy" ||
    pathname === "/privacy-policy" ||
    pathname === "/search" ||
    pathname === "/dz-news" ||
    /^\/dz-news\/[^/]+\/?$/.test(pathname) ||
    /^\/topics\/[^/]+\/?$/.test(pathname)
  );
}

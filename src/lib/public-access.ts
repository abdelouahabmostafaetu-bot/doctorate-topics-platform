/** Pages intentionally available to anonymous visitors, without granting access to APIs or mutations. */
export function isPublicReadRequest(pathname: string, method: string): boolean {
  if (method !== "GET" && method !== "HEAD") return false;
  return (
    pathname === "/" ||
    pathname === "/ads.txt" ||
    pathname === "/about" ||
    pathname === "/privacy" ||
    pathname === "/privacy-policy" ||
    pathname === "/search" ||
    pathname === "/universities" ||
    /^\/universities\/[^/]+\/?$/.test(pathname) ||
    pathname === "/lectures" ||
    /^\/lectures\/.+$/.test(pathname) ||
    pathname === "/library" ||
    /^\/library\/[^/]+\/?$/.test(pathname) ||
    pathname === "/theses" ||
    pathname === "/opportunities" ||
    /^\/opportunities\/[^/]+\/?$/.test(pathname) ||
    pathname === "/competitions" ||
    /^\/competitions\/.+$/.test(pathname) ||
    pathname === "/world" ||
    /^\/world\/[^/]+\/?$/.test(pathname) ||
    /^\/guide\/.+$/.test(pathname) ||
    pathname === "/contributors" ||
    pathname === "/latex-guide" ||
    pathname === "/coffee" ||
    pathname === "/dz-news" ||
    /^\/dz-news\/[^/]+\/?$/.test(pathname) ||
    /^\/topics\/[^/]+\/?$/.test(pathname) ||
    // واجهة بيانات الموبايل العامة للقراءة فقط (تطبيق أندرويد)
    /^\/api\/mobile\/v1(\/.*)?$/.test(pathname)
  );
}

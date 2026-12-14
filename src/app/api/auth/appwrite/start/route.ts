import { NextResponse } from "next/server";
import {
  oauth2StartUrl,
  socialProviderEnabled,
  SOCIAL_PROVIDERS,
  type SocialProvider,
} from "@/lib/appwrite-auth";
import { safeInternalPath } from "@/lib/safe-redirect";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const provider = url.searchParams.get("provider") as SocialProvider | null;
  if (!provider || !SOCIAL_PROVIDERS.includes(provider) || !socialProviderEnabled(provider)) {
    return NextResponse.redirect(new URL("/signin?reason=social-unavailable", url.origin));
  }
  const callbackUrl = safeInternalPath(url.searchParams.get("callbackUrl"));
  const success = new URL("/api/auth/appwrite/callback", url.origin);
  success.searchParams.set("provider", provider);
  success.searchParams.set("callbackUrl", callbackUrl);
  const failure = new URL("/signin?reason=social-failed", url.origin);
  return NextResponse.redirect(oauth2StartUrl(provider, success.toString(), failure.toString()));
}

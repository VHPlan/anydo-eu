import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type AppLocale } from "@/config/site";
import { LOCALE_COOKIE_NAME, routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

function isSupportedLocale(value: string | undefined): value is AppLocale {
  return Boolean(value && (SUPPORTED_LOCALES as readonly string[]).includes(value));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Root route "/" redirects to saved user preference cookie, or defaults to "/en".
  // Never auto-detect browser Accept-Language or GeoIP.
  if (pathname === "/") {
    const savedLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
    const targetLocale = isSupportedLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;
    const url = request.nextUrl.clone();
    url.pathname = `/${targetLocale}`;
    return NextResponse.redirect(url, 307);
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: ["/((?!api|admin|profile|_next|_vercel|.*\\..*).*)"],
};

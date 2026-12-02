import { cookies } from "next/headers";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type AppLocale } from "@/config/site";
import { LOCALE_COOKIE_NAME } from "@/i18n/routing";
import { isAdminAuthenticated, isAdminPasswordConfigured } from "@/lib/admin-auth";
import {
  buildAnalyticsSummary,
  listVisitorSessions,
  type AnalyticsSummary,
} from "@/lib/visitor-analytics";
import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";

export const dynamic = "force-dynamic";

async function resolveSavedLocale(): Promise<AppLocale> {
  const cookieStore = await cookies();
  const saved = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (saved && (SUPPORTED_LOCALES as readonly string[]).includes(saved)) {
    return saved as AppLocale;
  }
  return DEFAULT_LOCALE;
}

export default async function AdminAnalyticsPage() {
  const locale = await resolveSavedLocale();
  const passwordConfigured = isAdminPasswordConfigured();
  const authenticated = passwordConfigured ? await isAdminAuthenticated() : false;

  let initialData: AnalyticsSummary | null = null;
  if (authenticated) {
    const { storageMode, sessions } = await listVisitorSessions(500);
    initialData = buildAnalyticsSummary(sessions, "7d", storageMode);
  }

  return (
    <AnalyticsDashboard
      initialAuthenticated={authenticated}
      passwordConfigured={passwordConfigured}
      initialData={initialData}
      locale={locale}
    />
  );
}

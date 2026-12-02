import { isAdminAuthenticated, isAdminPasswordConfigured } from "@/lib/admin-auth";
import {
  buildAnalyticsSummary,
  listVisitorSessions,
  type AnalyticsSummary,
} from "@/lib/visitor-analytics";
import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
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
    />
  );
}

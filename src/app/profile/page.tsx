import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type AppLocale } from "@/config/site";
import { LOCALE_COOKIE_NAME } from "@/i18n/routing";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { findUserByEmail, getCurrentUserSession, toPublicUser } from "@/lib/user-auth";
import { listInquiries, listStudioProjects } from "@/lib/studio-projects";
import { ProfilePageClient } from "@/components/profile/ProfilePageClient";

export const dynamic = "force-dynamic";

async function resolveSavedLocale(): Promise<AppLocale> {
  const cookieStore = await cookies();
  const saved = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (saved && (SUPPORTED_LOCALES as readonly string[]).includes(saved)) {
    return saved as AppLocale;
  }
  return DEFAULT_LOCALE;
}

export default async function ProfilePage() {
  const locale = await resolveSavedLocale();
  const session = await getCurrentUserSession();
  if (!session) {
    redirect(`/${locale}`);
  }

  const stored = await findUserByEmail(session.email);
  if (!stored) {
    redirect(`/${locale}`);
  }

  const [allProjects, allInquiries, adminAccess] = await Promise.all([
    listStudioProjects(),
    listInquiries(),
    isAdminAuthenticated(),
  ]);

  const emailLower = stored.email.toLowerCase();
  const myProjects = allProjects.filter(
    (p) => p.clientEmail.trim().toLowerCase() === emailLower,
  );
  const myInquiries = allInquiries.filter(
    (i) => i.email.trim().toLowerCase() === emailLower,
  );

  return (
    <ProfilePageClient
      initialUser={toPublicUser(stored)}
      projects={myProjects}
      inquiries={myInquiries}
      isAdmin={adminAccess || stored.role === "admin"}
      locale={locale}
    />
  );
}

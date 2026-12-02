import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { findUserByEmail, getCurrentUserSession, toPublicUser } from "@/lib/user-auth";
import { listInquiries, listStudioProjects } from "@/lib/studio-projects";
import { ProfilePageClient } from "@/components/profile/ProfilePageClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getCurrentUserSession();
  if (!session) {
    redirect("/ro");
  }

  const stored = await findUserByEmail(session.email);
  if (!stored) {
    redirect("/ro");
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
    />
  );
}

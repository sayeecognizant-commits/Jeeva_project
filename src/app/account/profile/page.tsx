import { getOptionalUser } from "@/lib/security/auth-guard";
import { EmptyState } from "@/components/ui/states";
import { ProfileFormClient } from "./profile-client";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getOptionalUser();

  if (!user) {
    return (
      <EmptyState
        title="Sign in required"
        description="Configure Supabase credentials in .env.local and sign in to manage your profile."
        actionLabel="Go to Sign in"
        actionHref="/login"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Customer Profile</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Manage your contact details used across orders and shipping notifications.
        </p>
      </div>
      <ProfileFormClient
        initialFullName={user.fullName}
        initialEmail={user.email}
        initialPhone={user.phone ?? ""}
      />
    </div>
  );
}

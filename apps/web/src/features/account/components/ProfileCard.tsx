import type { CurrentUser } from "../types";

interface ProfileCardProps {
  user: CurrentUser;
}

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <section className="rounded-lg border border-gray-200 p-6">
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-500">Email</dt>
          <dd>{user.email}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Name</dt>
          <dd>{user.displayName ?? "—"}</dd>
        </div>
      </dl>
    </section>
  );
}

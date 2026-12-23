import type { CurrentUser } from "../types";

interface ProfileCardProps {
  user: CurrentUser;
}

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <section className="rounded-[14px] bg-panel p-5 sm:p-6">
      <dl className="space-y-2 text-base">
        <div className="flex justify-between">
          <dt className="text-muted">Пошта</dt>
          <dd>{user.email}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Ім’я</dt>
          <dd>{user.displayName ?? "—"}</dd>
        </div>
      </dl>
    </section>
  );
}

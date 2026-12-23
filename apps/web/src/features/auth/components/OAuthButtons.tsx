"use client";

import { Button } from "@/components/ui/Button";
import { IconGoogle, IconGithub } from "@/components/ui/icons";
import { OAUTH_PROVIDERS, type OAuthProviderId } from "../auth.config";
import { useOAuthRedirect } from "../useOAuthRedirect";

const ICONS: Record<OAuthProviderId, typeof IconGoogle> = {
  google: IconGoogle,
  github: IconGithub,
};

export function OAuthButtons() {
  const { startOAuth, pendingProvider } = useOAuthRedirect();

  return (
    <div className="flex flex-col gap-3">
      {OAUTH_PROVIDERS.map(({ id, label }) => {
        const Icon = ICONS[id];
        return (
          <Button
            key={id}
            type="button"
            variant="outline"
            className="w-full"
            isLoading={pendingProvider === id}
            onClick={() => startOAuth(id)}
          >
            <Icon className="h-4 w-4" />
            Продовжити з {label}
          </Button>
        );
      })}
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/Button";
import { IconGoogle, IconGithub } from "@/components/ui/icons";
import { returnPathFromUrl } from "@/lib/return-path";
import { getOAuthUrl, OAUTH_PROVIDERS, type OAuthProviderId } from "../auth.config";

const ICONS: Record<OAuthProviderId, typeof IconGoogle> = {
  google: IconGoogle,
  github: IconGithub,
};

export function OAuthButtons() {
  return (
    <div className="flex flex-col gap-2">
      {OAUTH_PROVIDERS.map(({ id, label }) => {
        const Icon = ICONS[id];
        return (
          <Button
            key={id}
            type="button"
            variant="outline"
            className="w-full"
            // No spinner: the Back button would bring the page back with it still on.
            onClick={() => window.location.assign(getOAuthUrl(id, returnPathFromUrl()))}
          >
            <Icon aria-hidden="true" className="h-5 w-5" />
            Продовжити з {label}
          </Button>
        );
      })}
    </div>
  );
}

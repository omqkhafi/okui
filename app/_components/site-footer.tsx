// SPDX-License-Identifier: Apache-2.0
import { GithubIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";

import type { Locale } from "../_lib/locale";
import { REPO_URL, siteMessages } from "../_lib/messages";

export function SiteFooter({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground">
        <p>
          <a
            className="ok-focus-ring underline underline-offset-4"
            href={`${REPO_URL}/blob/main/LICENSE`}
          >
            {m.footerLicense}
          </a>
        </p>
        <a
          className="ok-focus-ring inline-flex items-center gap-2 hover:text-foreground"
          href={REPO_URL}
        >
          <Icon icon={GithubIcon} size={18} />
          {m.repository}
        </a>
      </div>
    </footer>
  );
}

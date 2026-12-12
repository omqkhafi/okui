// SPDX-License-Identifier: Apache-2.0

import { Icon } from "@/components/okui/icon";
import type { IconData } from "@/lib/okui/icon-render";
import { AccessibilityIcon } from "@/lib/okui/icons/accessibility";
import { ComponentIcon } from "@/lib/okui/icons/component";
import { CursorClickIcon } from "@/lib/okui/icons/cursor-click";
import { DiamondIcon } from "@/lib/okui/icons/diamond";
import { EqualizerIcon } from "@/lib/okui/icons/equalizer";
import { LayersIcon } from "@/lib/okui/icons/layers";
import { PaletteIcon } from "@/lib/okui/icons/palette";
import { PlayCircleIcon } from "@/lib/okui/icons/play-circle";
import { TransferHorizontalIcon } from "@/lib/okui/icons/transfer-horizontal";
import { TranslateIcon } from "@/lib/okui/icons/translate";
import { VolumeHighIcon } from "@/lib/okui/icons/volume-high";

import { getPageByPath, type Page } from "../../_lib/content";
import { localePath, type Locale } from "../../_lib/locale";
import { IntentLink as Link } from "../layout/intent-link";
import { StatusBadge } from "../status-badge";

// The icon of each page below Foundation. Pages below another page have no icon in the sidebar
// (see nav-icons.ts), so the cards of the Foundation page carry their own.
const OBJECT_ICONS: Readonly<Record<string, IconData>> = {
  "/docs/themes": PaletteIcon,
  "/docs/themes/tokens": EqualizerIcon,
  "/docs/foundation/shape": DiamondIcon,
  "/docs/foundation/icons": ComponentIcon,
  "/docs/foundation/shadows": LayersIcon,
  "/docs/foundation/motion": PlayCircleIcon,
  "/docs/foundation/micro-interactions": CursorClickIcon,
  "/docs/foundation/morph": TransferHorizontalIcon,
  "/docs/foundation/interaction": CursorClickIcon,
  "/docs/foundation/sounds": VolumeHighIcon,
  "/docs/foundation/language": TranslateIcon,
  "/docs/foundation/accessibility": AccessibilityIcon,
};

/**
 * The pages named in `to` as cards with an icon, the title, a Beta mark where the page has one and
 * the page's own description. The cards share the grid and the look of the related pages.
 */
export function ObjectCards({ to, locale }: { to: string; locale: Locale }) {
  const pages = to
    .split(",")
    .map((path) => getPageByPath(locale, path.trim()))
    .filter((page): page is Page => page !== undefined);
  return (
    <ul className="related-cards" data-count={pages.length}>
      {pages.map((page) => {
        const icon = OBJECT_ICONS[page.path];
        return (
          <li key={page.path} className="m-0!">
            <Link href={localePath(locale, page.path)} className="related-card ok-focus-ring">
              <span className="related-card-title">
                {icon ? (
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-(--ok-radius-control) bg-background text-foreground in-data-[look-depth]:shadow-xs in-data-[look-depth]:inset-shadow-lit [&_svg]:size-4"
                  >
                    <Icon icon={icon} />
                  </span>
                ) : null}
                {page.nav ?? page.title}
                {page.status ? <StatusBadge locale={locale} status={page.status} /> : null}
              </span>
              <span className="related-card-text">
                <span>{page.description}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

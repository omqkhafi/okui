// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import {
  Badge,
  BadgeAnchor,
  BadgeCount,
  BadgeOverlay,
  type BadgeColor,
} from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { BellIcon } from "@/lib/okui/icons/bell";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

import { LanguageProvider, RemoveFixture } from "./remove-fixture";

export const metadata: Metadata = { title: "Badge fixtures" };

const VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "ghost",
  "link",
  "success",
  "warning",
  "info",
] as const;

const TONES = ["default", "destructive", "success", "warning", "info"] as const;
const APPEARANCES = ["solid", "soft"] as const;
const COLORS: BadgeColor[] = ["teal", "sky", "violet", "orchid", "rose", "amber"];

// A page of static badges for the browser specs. It is a fixture, not a demo, and it has no
// animated badge, so what it loads is what a page of static badges loads.
export default function Page() {
  return (
    <LanguageProvider>
      <main className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
        <h1 className="text-2xl font-semibold">Badge fixtures</h1>

        <section aria-label="Variants" className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <Badge key={variant} variant={variant} data-testid={`variant-${variant}`}>
              {variant}
            </Badge>
          ))}
        </section>

        <section aria-label="Sizes" className="flex flex-wrap items-center gap-3">
          <Badge data-testid="size-default">Default</Badge>
          <Badge size="lg" data-testid="size-lg">
            Large
          </Badge>
          <Badge variant="secondary" data-testid="size-default-ar" lang="ar">
            شارة
          </Badge>
          <Badge variant="secondary" size="lg" data-testid="size-lg-ar" lang="ar">
            شارة كبيرة
          </Badge>
          <Badge variant="secondary" data-testid="caps-default" lang="en">
            HEH
          </Badge>
          <Badge variant="secondary" size="lg" data-testid="caps-lg" lang="en">
            HEH
          </Badge>
          <Badge variant="success" data-testid="size-default-ar-marks" lang="ar">
            مُكتمِل
          </Badge>
        </section>

        <section aria-label="Icons" className="flex flex-wrap items-center gap-3">
          <Badge variant="success" data-testid="icon-start">
            <Icon icon={CheckCircleIcon} data-icon="inline-start" />
            Paid
          </Badge>
          <Badge variant="warning" data-testid="icon-end">
            Review
            <Icon icon={AlertIcon} data-icon="inline-end" />
          </Badge>
          <Badge variant="info" data-testid="icon-both">
            <Icon icon={InfoCircleIcon} data-icon="inline-start" />
            Both
            <Icon icon={ChevronRightIcon} data-icon="inline-end" />
          </Badge>
          <Badge data-testid="icon-own-size">
            <Icon icon={InfoCircleIcon} data-icon="inline-start" className="size-4" />
            Own size
          </Badge>
          <Badge variant="secondary" aria-label="Notifications" data-testid="icon-only">
            <Icon icon={BellIcon} />
          </Badge>
          <Badge variant="secondary" data-testid="icon-only-unnamed">
            <Icon icon={BellIcon} />
          </Badge>
          <Badge variant="success" aria-label="Paid" data-testid="status-icon-only">
            <Icon icon={CheckCircleIcon} />
          </Badge>
        </section>

        <section aria-label="Links" className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <Badge
              key={variant}
              variant={variant}
              render={<a href="#next" />}
              data-testid={`link-${variant}`}
            >
              {variant} link
            </Badge>
          ))}
        </section>

        <section aria-label="Counts" className="flex flex-wrap items-center gap-3">
          <Badge data-testid="count-plus">+3</Badge>
          <Badge variant="secondary" data-testid="count-number">
            {12}
          </Badge>
          <Badge variant="secondary" data-testid="count-more">
            99+
          </Badge>
          <Badge variant="secondary" data-testid="count-inside">
            Unread <BadgeCount>+3</BadgeCount>
          </Badge>
          <Badge variant="secondary" data-testid="not-a-count">
            3 new
          </Badge>
        </section>

        <section aria-label="Appearances" className="flex flex-col gap-3">
          {APPEARANCES.map((appearance) => (
            <div key={appearance} className="flex flex-wrap items-center gap-3">
              {TONES.map((tone) => (
                <Badge
                  key={tone}
                  variant={tone}
                  appearance={appearance}
                  data-testid={`appearance-${appearance}-${tone}`}
                >
                  {tone}
                </Badge>
              ))}
              {COLORS.map((color) => (
                <Badge
                  key={color}
                  color={color}
                  appearance={appearance}
                  data-testid={`color-${appearance}-${color}`}
                >
                  {color}
                </Badge>
              ))}
            </div>
          ))}
        </section>

        <section aria-label="More sizes" className="flex flex-wrap items-center gap-3">
          <Badge size="sm" data-testid="size-sm">
            Small
          </Badge>
          <Badge size="xl" data-testid="size-xl">
            Extra large
          </Badge>
          <Badge size="sm" variant="secondary" data-testid="size-sm-ar" lang="ar">
            شارة
          </Badge>
          <Badge size="xl" variant="secondary" data-testid="size-xl-ar" lang="ar">
            شارة كبيرة
          </Badge>
        </section>

        <section aria-label="Dots" className="flex flex-wrap items-center gap-3">
          <Badge dot variant="success" appearance="soft" data-testid="dot-soft">
            Online
          </Badge>
          <Badge dot pulse variant="info" appearance="soft" data-testid="dot-pulse">
            Syncing
          </Badge>
          <Badge dot variant="destructive" data-testid="dot-solid">
            Down
          </Badge>
          <Badge dot variant="success" aria-label="Online" data-testid="dot-only" />
          <Badge dot pulse variant="warning" aria-label="Delayed" data-testid="dot-only-pulse" />
          <Badge dot variant="success" size="sm" aria-label="Small dot" data-testid="dot-only-sm" />
          <Badge dot variant="success" size="xl" aria-label="Large dot" data-testid="dot-only-xl" />
          <Badge dot variant="success" data-testid="dot-only-unnamed" />
        </section>

        <section aria-label="Icon props" className="flex flex-wrap items-center gap-3">
          <Badge
            variant="success"
            appearance="soft"
            icon={<Icon icon={CheckCircleIcon} />}
            data-testid="icon-prop-start"
          >
            Paid
          </Badge>
          <Badge
            variant="warning"
            appearance="soft"
            iconEnd={<Icon icon={AlertIcon} />}
            data-testid="icon-prop-end"
          >
            Review
          </Badge>
        </section>

        <section aria-label="Count prop" className="flex flex-wrap items-center gap-3">
          <Badge count={8} data-testid="count-prop" />
          <Badge count={120} variant="destructive" data-testid="count-prop-max" />
          <Badge count={120} max={9} data-testid="count-prop-max-9" />
          <Badge count={0} data-testid="count-prop-zero" />
          <Badge count={0} showZero variant="secondary" data-testid="count-prop-show-zero" />
          <Badge count={12} numerals="arabic" data-testid="count-prop-arabic" />
          <Badge count={150} numerals="arabic" data-testid="count-prop-arabic-max" />
        </section>

        <section aria-label="Remove" className="flex flex-wrap items-center gap-3">
          <RemoveFixture />
        </section>

        <section aria-label="Truncate" className="flex flex-col gap-3">
          <div className="w-40 border p-1" data-testid="truncate-box">
            <Badge truncate variant="secondary" data-testid="truncate">
              A label that is much too long for its box
            </Badge>
          </div>
          <div className="w-40 border p-1" data-testid="no-truncate-box">
            <Badge variant="secondary" data-testid="no-truncate">
              A label that is much too long for its box
            </Badge>
          </div>
        </section>

        <section aria-label="Overlay" className="flex flex-wrap items-center gap-10 p-4">
          {(["top-end", "top-start", "bottom-end", "bottom-start"] as const).map((placement) => (
            <BadgeAnchor key={placement} data-testid={`anchor-${placement}`}>
              <span className="inline-flex size-10 items-center justify-center rounded-md border">
                <Icon icon={BellIcon} />
              </span>
              <BadgeOverlay placement={placement} data-testid={`overlay-${placement}`}>
                <Badge size="sm" variant="destructive" count={5} aria-hidden="true" />
              </BadgeOverlay>
            </BadgeAnchor>
          ))}
          <BadgeAnchor data-testid="anchor-dot">
            <span className="inline-flex size-10 items-center justify-center rounded-md border">
              <Icon icon={BellIcon} />
            </span>
            <BadgeOverlay data-testid="overlay-dot">
              <Badge dot pulse variant="success" aria-label="Online" />
            </BadgeOverlay>
          </BadgeAnchor>
          <BadgeAnchor data-testid="anchor-zero">
            <span className="inline-flex size-10 items-center justify-center rounded-md border">
              <Icon icon={BellIcon} />
            </span>
            <BadgeOverlay>
              <Badge size="sm" variant="destructive" count={0} />
            </BadgeOverlay>
          </BadgeAnchor>
        </section>

        <section aria-label="Shape" className="flex flex-wrap items-center gap-3">
          <Badge data-testid="radius-class" className="rounded-[3px]">
            Class radius
          </Badge>
        </section>
      </main>
    </LanguageProvider>
  );
}

// SPDX-License-Identifier: Apache-2.0
import {
  Alert02Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  Notification01Icon,
} from "@hugeicons/core-free-icons";
import type { Metadata } from "next";

import { Badge, BadgeCount } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";

export const metadata: Metadata = { title: "Badge fixtures" };

const VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
  "success",
  "warning",
  "info",
] as const;

// A page of static badges for the browser specs. It is a fixture, not a demo, and it has no
// animated badge, so what it loads is what a page of static badges loads.
export default function Page() {
  return (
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
        <Badge variant="outline" data-testid="caps-default">
          HEH
        </Badge>
        <Badge variant="outline" size="lg" data-testid="caps-lg">
          HEH
        </Badge>
        <Badge variant="success" data-testid="size-default-ar-marks" lang="ar">
          مُكتمِل
        </Badge>
      </section>

      <section aria-label="Icons" className="flex flex-wrap items-center gap-3">
        <Badge variant="success" data-testid="icon-start">
          <Icon icon={CheckmarkCircle02Icon} data-icon="inline-start" />
          Paid
        </Badge>
        <Badge variant="warning" data-testid="icon-end">
          Review
          <Icon icon={Alert02Icon} data-icon="inline-end" />
        </Badge>
        <Badge variant="info" data-testid="icon-both">
          <Icon icon={InformationCircleIcon} data-icon="inline-start" />
          Both
          <Icon icon={ArrowRight01Icon} data-icon="inline-end" />
        </Badge>
        <Badge data-testid="icon-own-size">
          <Icon icon={InformationCircleIcon} data-icon="inline-start" className="size-4" />
          Own size
        </Badge>
        <Badge variant="secondary" aria-label="Notifications" data-testid="icon-only">
          <Icon icon={Notification01Icon} />
        </Badge>
        <Badge variant="secondary" data-testid="icon-only-unnamed">
          <Icon icon={Notification01Icon} />
        </Badge>
        <Badge variant="success" aria-label="Paid" data-testid="status-icon-only">
          <Icon icon={CheckmarkCircle02Icon} />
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
        <Badge variant="outline" data-testid="count-inside">
          Unread <BadgeCount>+3</BadgeCount>
        </Badge>
        <Badge variant="outline" data-testid="not-a-count">
          3 new
        </Badge>
      </section>

      <section aria-label="Shape" className="flex flex-wrap items-center gap-3">
        <Badge data-testid="radius-class" className="rounded-[3px]">
          Class radius
        </Badge>
      </section>
    </main>
  );
}

// SPDX-License-Identifier: Apache-2.0
import { Alert02Icon, Idea01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";

import { Icon } from "@/components/okui/icon";

const KINDS = {
  note: InformationCircleIcon,
  tip: Idea01Icon,
  warning: Alert02Icon,
} as const;

// A note set apart from the text. The kind is carried by the icon and the title, never by color alone.
export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof KINDS;
  title?: string;
  children: ReactNode;
}) {
  return (
    <div role="note" className="callout" data-type={type}>
      <Icon icon={KINDS[type]} size={20} className="callout-icon" />
      <div className="callout-body">
        {title ? <p className="callout-title">{title}</p> : null}
        {children}
      </div>
    </div>
  );
}

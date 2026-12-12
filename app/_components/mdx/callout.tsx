// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { IdeaIcon } from "@/lib/okui/icons/idea";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

const KINDS = {
  note: InfoCircleIcon,
  tip: IdeaIcon,
  warning: AlertIcon,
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

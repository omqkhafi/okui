// SPDX-License-Identifier: Apache-2.0
import type { Status } from "../_lib/content";
import type { Locale } from "../_lib/locale";
import { siteMessages } from "../_lib/messages";

export function StatusBadge({ locale, status }: { locale: Locale; status: Status }) {
  return (
    <span className="badge" data-status={status}>
      {siteMessages[locale].status[status]}
    </span>
  );
}

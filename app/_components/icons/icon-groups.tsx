// SPDX-License-Identifier: Apache-2.0
// The registry item of each subcategory and how many icons it brings, read from icons/source. It is
// server HTML, so the names are on the page before any script runs.
import { iconGroupRows } from "../../_lib/icon-set";
import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";

export function IconGroups({ locale }: { locale: Locale }) {
  const m = siteMessages[locale].iconsPage;
  return (
    <div className="table-wrap" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">{m.groups}</th>
            <th scope="col">{m.item}</th>
            <th scope="col">{m.iconCount}</th>
          </tr>
        </thead>
        <tbody>
          {iconGroupRows(locale).map((group) => (
            <tr key={group.token}>
              <td>{group.name}</td>
              <td>
                <code dir="ltr">{group.token}</code>
              </td>
              <td>{group.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

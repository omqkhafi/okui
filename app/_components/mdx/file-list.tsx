// SPDX-License-Identifier: Apache-2.0
import { siteMessages } from "../../_lib/messages";
import type { Locale } from "../../_lib/locale";
import { getInstallPlan } from "../../_lib/registry-files";
import { CopyButton } from "../copy-button";

// The files an item installs: where each goes in your project and how long it is. Read from
// registry.json and the built items, so it cannot drift from what the CLI does.
export function FileList({ item, locale }: { item: string; locale: Locale }) {
  const m = siteMessages[locale];
  const plan = getInstallPlan(item);
  const several = plan.items.length > 1;
  return (
    <div className="file-list">
      <div className="file-list-bar">
        <span>
          {m.files} <span className="file-list-count">{plan.files.length}</span>
        </span>
        <CopyButton
          urls={plan.items.map((name) => `/r/${name}.json`)}
          label={m.copyAll}
          done={m.copied}
          failed={m.copyFailed}
          variant="text"
        />
      </div>
      <div className="table-wrap" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {several ? <th scope="col">{m.fileItem}</th> : null}
              <th scope="col">{m.fileTarget}</th>
              <th scope="col">{m.fileLines}</th>
            </tr>
          </thead>
          <tbody>
            {plan.files.map((file) => (
              <tr key={file.target}>
                {several ? (
                  <td>
                    <code>{file.item}</code>
                  </td>
                ) : null}
                <td>
                  <code dir="ltr">{file.target}</code>
                </td>
                <td>{file.lines}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

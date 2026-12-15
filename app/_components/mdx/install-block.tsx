// SPDX-License-Identifier: Apache-2.0
import { CodeCommand } from "@/components/okui/code-command";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { getInstallPlan } from "../../_lib/registry-files";
import { FileList } from "./file-list";
import { InstallTabs } from "./install-tabs";

// Every command is written once, as npm writes it, and Code Command turns it into the other three.
const SHADCN = "npx shadcn@latest";

/** The CLI command of one or more items, for the pages that only need that. */
function CliInstall({ items }: { items: string[] }) {
  return <CodeCommand command={`${SHADCN} add ${items.map((i) => `@okui/${i}`).join(" ")}`} />;
}

/**
 * Any shadcn command in the four package managers, for the pages that are not an install, such as
 * `init`. `command` is what follows the runner: `init https://…`.
 */
export function CommandBlock({ command }: { command: string; locale?: Locale }) {
  return (
    <div className="install-block">
      <CodeCommand command={`${SHADCN} ${command}`} />
    </div>
  );
}

// CLI or Manual. The CLI tab is four package-manager tabs with a copy button. The Manual tab is the
// dependencies command and the list of files, both built from the registry. `manual={false}` gives
// the CLI alone.
export function InstallBlock({
  item,
  items,
  manual = true,
  locale,
}: {
  item?: string;
  items?: string;
  manual?: boolean;
  locale: Locale;
}) {
  const m = siteMessages[locale];
  const names = items ? items.split(",").map((name) => name.trim()) : item ? [item] : [];
  const cli = <CliInstall items={names} />;
  if (!manual) return <div className="install-block">{cli}</div>;

  const plans = names.map(getInstallPlan);
  const dependencies = [...new Set(plans.flatMap((plan) => plan.dependencies))];
  const manualPanel = (
    <div className="install-manual">
      {dependencies.length > 0 ? (
        <>
          <p className="install-step">{m.dependencies}</p>
          <CodeCommand command={`npm install ${dependencies.join(" ")}`} />
        </>
      ) : null}
      <p className="install-step">{m.copyFiles}</p>
      {names.map((name) => (
        <FileList key={name} item={name} locale={locale} />
      ))}
      <p className="install-note">{m.manualNote}</p>
    </div>
  );
  return (
    <div className="install-block">
      <p className="install-lead">{m.installLead}</p>
      <InstallTabs
        label={m.installMethod}
        panels={[
          { id: "cli", label: m.cli, panel: cli },
          { id: "manual", label: m.manual, panel: manualPanel },
        ]}
      />
    </div>
  );
}

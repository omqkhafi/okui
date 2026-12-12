// SPDX-License-Identifier: Apache-2.0
import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { getInstallPlan } from "../../_lib/registry-files";
import { Tabs, type TabItem } from "../tabs";
import { CodeBlock } from "./code-block";
import { FileList } from "./file-list";

// The only place the four package managers appear: install instructions for users of OKUI.
const MANAGERS = [
  { name: "bun", run: "bunx --bun shadcn@latest", add: "bun add" },
  { name: "npm", run: "npx shadcn@latest", add: "npm install" },
  { name: "pnpm", run: "pnpm dlx shadcn@latest", add: "pnpm add" },
  { name: "yarn", run: "yarn dlx shadcn@latest", add: "yarn add" },
] as const;

function managerTabs(
  label: string,
  locale: Locale,
  command: (manager: (typeof MANAGERS)[number]) => string,
) {
  const items: TabItem[] = MANAGERS.map((manager) => ({
    id: manager.name,
    label: manager.name,
    panel: <CodeBlock code={command(manager)} lang="bash" locale={locale} />,
  }));
  return <Tabs label={label} items={items} variant="line" />;
}

/** The CLI command of one or more items, for the pages that only need that. */
function CliInstall({ items, locale }: { items: string[]; locale: Locale }) {
  const m = siteMessages[locale];
  return managerTabs(
    m.packageManager,
    locale,
    (manager) => `${manager.run} add ${items.map((i) => `@okui/${i}`).join(" ")}`,
  );
}

/**
 * Any shadcn command in the four package managers, for the pages that are not an install, such as
 * `init`. `command` is what follows the runner: `init https://…`.
 */
export function CommandBlock({ command, locale }: { command: string; locale: Locale }) {
  const m = siteMessages[locale];
  return (
    <div className="install-block">
      {managerTabs(m.packageManager, locale, (manager) => `${manager.run} ${command}`)}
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
  const cli = <CliInstall items={names} locale={locale} />;
  if (!manual) return <div className="install-block">{cli}</div>;

  const plans = names.map(getInstallPlan);
  const dependencies = [...new Set(plans.flatMap((plan) => plan.dependencies))];
  const manualPanel = (
    <div className="install-manual">
      {dependencies.length > 0 ? (
        <>
          <p className="install-step">{m.dependencies}</p>
          {managerTabs(
            m.packageManager,
            locale,
            (manager) => `${manager.add} ${dependencies.join(" ")}`,
          )}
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
      <Tabs
        label={m.installMethod}
        variant="pill"
        items={[
          { id: "cli", label: m.cli, panel: cli },
          { id: "manual", label: m.manual, panel: manualPanel },
        ]}
      />
    </div>
  );
}

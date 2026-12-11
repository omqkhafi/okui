// SPDX-License-Identifier: Apache-2.0
// llms.txt and llms-full.txt, in the llms.txt format: an H1, a one-line summary, a block of notes
// without headings, then H2 sections of `- [Title](url): description`. Built at build time from
// the same pages the site renders; links point at the Markdown twins.
import { GROUPS, getPage, getPages, type Page } from "./content";
import { LOCALES, localePath, type Locale } from "./locale";
import { pageToMarkdown } from "./markdown";
import { llmsMessages } from "./llms-messages";
import { siteMessages } from "./messages";
import { getReadingOrder } from "./nav";
import { routeOf, type SiteRoute } from "./routes";
import {
  INSTALL_COMMAND,
  REGISTRY_INDEX_URL,
  REGISTRY_NAME,
  REGISTRY_URL_TEMPLATE,
  SITE_DESCRIPTION,
  SITE_NAME,
  absoluteUrl,
  installToken,
} from "./site";

const LLMS_PATH = "/llms.txt";
const LLMS_FULL_PATH = "/llms-full.txt";
export const llmsPath = (locale: Locale) => localePath(locale, LLMS_PATH);
export const llmsFullPath = (locale: Locale) => localePath(locale, LLMS_FULL_PATH);

/** A plain-text response, for the llms route handlers. */
export const plainText = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });

const fence = (lang: string, body: string) => `\`\`\`${lang}\n${body}\n\`\`\``;

// The short "how to install" block that opens every file. English or Arabic prose around the same
// commands.
function installBlock(locale: Locale): string {
  const m = llmsMessages[locale];
  const config = JSON.stringify(
    { registries: { [REGISTRY_NAME]: REGISTRY_URL_TEMPLATE } },
    null,
    2,
  );
  return [
    `**${m.howToInstall}**`,
    m.notOnNpm,
    m.addRegistry,
    fence("json", config),
    m.installItem,
    fence("bash", `${INSTALL_COMMAND} ${installToken("button")}`),
    m.installPlace,
    m.registryEndpoints.replace("{index}", REGISTRY_INDEX_URL),
  ].join("\n\n");
}

function pageLine(route: SiteRoute): string {
  const { page, locale } = route;
  const install = page.item
    ? ` ${llmsMessages[locale].installToken}: \`${installToken(page.item)}\` (\`${INSTALL_COMMAND} ${installToken(page.item)}\`)`
    : "";
  return `- [${page.title}](${route.twinUrl}): ${page.description}${install}`;
}

// Every page of a language: the home page, the app pages (Create), then the sidebar order.
const orderedPages = (locale: Locale): Page[] => [
  getPage(locale, [])!,
  ...getPages(locale).filter((page) => page.kind === "app"),
  ...getReadingOrder(locale),
];

// One section per sidebar group, in sidebar order. The home page opens the first one.
function pageSections(locale: Locale, labels: Locale = locale, suffix = ""): string[] {
  const m = siteMessages[labels];
  const pages = orderedPages(locale);
  return GROUPS.flatMap((group) => {
    const inGroup = pages.filter((page) => page.group === group);
    if (inGroup.length === 0) return [];
    return [
      `## ${m.groups[group]}${suffix}\n\n${inGroup.map((p) => pageLine(routeOf(p))).join("\n")}`,
    ];
  });
}

const registrySection = (locale: Locale) => {
  const m = llmsMessages[locale];
  return `## ${m.registry}\n\n- [${m.registryIndex}](${REGISTRY_INDEX_URL}): ${m.registryIndexNote}`;
};

function optionalSection(locale: Locale | undefined): string {
  const links = (locale ? [locale] : LOCALES).flatMap((l) => {
    const m = llmsMessages[l];
    const name = m.languageNames[l];
    return [
      `- [${m.fullText} (${name})](${absoluteUrl(llmsFullPath(l))}): ${m.fullTextNote}`,
      ...(locale
        ? []
        : [
            `- [${m.languageIndex} (${name})](${absoluteUrl(llmsPath(l))}): ${m.languageIndexNote}`,
          ]),
    ];
  });
  return `## ${llmsMessages[locale ?? "en"].optional}\n\n${links.join("\n")}`;
}

/** /llms.txt: both languages, one section per group and language. */
export function llmsIndex(): string {
  const m = llmsMessages.en;
  return (
    [
      `# ${SITE_NAME}`,
      `> ${SITE_DESCRIPTION}`,
      installBlock("en"),
      ...LOCALES.flatMap((locale) => pageSections(locale, "en", ` (${m.languageNames[locale]})`)),
      registrySection("en"),
      optionalSection(undefined),
    ].join("\n\n") + "\n"
  );
}

/** /en/llms.txt and /ar/llms.txt: the pages of one language, in that language. */
export function llmsLocale(locale: Locale): string {
  const home = getPage(locale, [])!;
  return (
    [
      `# ${SITE_NAME}`,
      `> ${home.description}`,
      installBlock(locale),
      ...pageSections(locale),
      registrySection(locale),
      optionalSection(locale),
    ].join("\n\n") + "\n"
  );
}

const pageText = (page: Page) => {
  const route = routeOf(page);
  return `${llmsMessages[page.locale].source}: ${route.url}\n\n${pageToMarkdown(page)}`;
};

/** /llms-full.txt, /en/llms-full.txt and /ar/llms-full.txt: the full Markdown of every page. */
export function llmsFull(locale?: Locale): string {
  const locales = locale ? [locale] : LOCALES;
  const lang = locale ?? "en";
  const m = llmsMessages[lang];
  const home = getPage(lang, [])!;
  const title = locale
    ? `${SITE_NAME}: ${m.fullDocumentation} (${m.languageNames[locale]})`
    : `${SITE_NAME}: ${m.fullDocumentation}`;
  const header = [
    `# ${title}`,
    `> ${locale ? home.description : SITE_DESCRIPTION}`,
    installBlock(lang),
  ];
  const pages = locales.flatMap((l) => orderedPages(l).map(pageText));
  return `${header.join("\n\n")}\n\n---\n\n${pages.join("\n\n---\n\n")}\n`;
}

// SPDX-License-Identifier: Apache-2.0
// The words around the commands in llms.txt, in both languages. Only the build reads this file;
// it is kept apart from messages.ts, which the browser also loads.
import type { Locale } from "./locale";

const en = {
  howToInstall: "How to install",
  addRegistry: "Add the registry under `registries` in `components.json`:",
  installItem: "Install an item with the shadcn CLI, using its install token:",
  installPlace:
    "Components install to `components/okui/`, never `components/ui/`. Library code goes to `lib/okui/` and hooks to `hooks/okui/`.",
  notOnNpm:
    "OKUI is not on npm, and there is no `npm install okui`. It installs only through the shadcn registry.",
  registryEndpoints:
    "The registry index is {index}. Each item is at `/r/<name>.json`, with its source files inline.",
  installToken: "Install",
  languageNames: { en: "English", ar: "Arabic" },
  fullDocumentation: "full documentation",
  source: "Source",
  registry: "Registry",
  registryIndex: "Registry index",
  registryIndexNote: "Every item of the registry, as JSON.",
  optional: "Optional",
  fullText: "Full text",
  fullTextNote: "Every page as one Markdown file.",
  languageIndex: "Index",
  languageIndexNote: "The llms.txt index of one language.",
};

type LlmsMessages = typeof en;

const ar: LlmsMessages = {
  howToInstall: "طريقة التثبيت",
  addRegistry: "أضف السجل ضمن `registries` في `components.json`:",
  installItem: "ثبّت عنصرًا بأداة shadcn باستخدام رمز تثبيته:",
  installPlace:
    "تُثبَّت المكوّنات في `components/okui/` وليس في `components/ui/`. وتذهب شيفرة المكتبة إلى `lib/okui/` والخطّافات إلى `hooks/okui/`.",
  notOnNpm: "OKUI ليست على npm، ولا يوجد `npm install okui`. تُثبَّت عبر سجل shadcn فقط.",
  registryEndpoints: "فهرس السجل هو {index}. وكل عنصر في المسار `/r/<name>.json` ومعه ملفات مصدره.",
  installToken: "التثبيت",
  languageNames: { en: "الإنجليزية", ar: "العربية" },
  fullDocumentation: "التوثيق الكامل",
  source: "المصدر",
  registry: "السجل",
  registryIndex: "فهرس السجل",
  registryIndexNote: "كل عناصر السجل بصيغة JSON.",
  optional: "اختياري",
  fullText: "النص الكامل",
  fullTextNote: "كل الصفحات في ملف Markdown واحد.",
  languageIndex: "الفهرس",
  languageIndexNote: "فهرس llms.txt للغة واحدة.",
};

export const llmsMessages: Record<Locale, LlmsMessages> = { en, ar };

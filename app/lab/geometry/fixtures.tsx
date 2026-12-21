// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { ChartTooltip, Grid, Legend, XAxis, YAxis } from "@/components/okui/chart";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandShortcut,
} from "@/components/okui/command";
import { ConfirmButton } from "@/components/okui/confirm-button";
import { DateInput } from "@/components/okui/date-input";
import { DatePicker } from "@/components/okui/date-picker";
import { Icon } from "@/components/okui/icon";
import { ColorPicker } from "@/components/okui/color-picker";
import { SearchInput } from "@/components/okui/search-input";
import { ExpandingInput, Input } from "@/components/okui/input";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  Menubar,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/okui/menu";
import { MentionInput } from "@/components/okui/mention-input";
import { ModelPicker } from "@/components/okui/model-picker";
import { NumberInput } from "@/components/okui/number-input";
import { PasswordField } from "@/components/okui/password-field";
import { PhoneInput } from "@/components/okui/phone-input";
import { Line, LineChart } from "@/components/okui/line-chart";
import { Code } from "@/components/okui/code";
import { Confirmation } from "@/components/okui/confirmation";
import { Markdown } from "@/components/okui/markdown";
import { Message, MessageContent } from "@/components/okui/message";
import { Pagination } from "@/components/okui/pagination";
import {
  PromptInput,
  PromptInputAction,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/okui/prompt-input";
import { Card, CardContent } from "@/components/okui/card";
import { Question } from "@/components/okui/question";
import { ScrubInput } from "@/components/okui/scrub-input";
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Skeleton, SkeletonText } from "@/components/okui/skeleton";
import { SplitButton } from "@/components/okui/split-button";
import { TagInput } from "@/components/okui/tag-input";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { AttachmentIcon } from "@/lib/okui/icons/attachment";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { SearchIcon } from "@/lib/okui/icons/search";

import { BADGE_SIZES, LANGS, ROW_SIZES, SIZES, type Lang, type RowSize, type Size } from "./sizes";

// What each language says. The same words in both, so a box that fits one and clips the other shows.
const WORDS: Record<
  Lang,
  Record<"label" | "value" | "tag" | "option" | "placeholder" | "secret", string>
> = {
  en: {
    label: "Save",
    value: "Quarterly report",
    tag: "Design",
    option: "Weekly summary",
    placeholder: "Select an option",
    secret: "secret",
  },
  ar: {
    label: "حفظ",
    value: "التقرير الفصلي",
    tag: "تصميم",
    option: "الملخص الأسبوعي",
    placeholder: "اختر خيارًا",
    secret: "كلمة السر",
  },
};
const OPTIONS: Record<Lang, string[]> = {
  en: ["Weekly summary", "Monthly report", "Yearly review"],
  ar: ["الملخص الأسبوعي", "التقرير الشهري", "المراجعة السنوية"],
};

// The people a mention field suggests, and the models a model picker lists.
const PEOPLE: Record<Lang, { value: string; label: string }[]> = {
  en: [
    { value: "maya", label: "Maya Chen" },
    { value: "omar", label: "Omar Haddad" },
  ],
  ar: [
    { value: "maya", label: "مايا شين" },
    { value: "omar", label: "عمر حداد" },
  ],
};
const MODELS: Record<Lang, { id: string; name: string; provider: string }[]> = {
  en: [
    { id: "a", name: "Quarterly report", provider: "Studio" },
    { id: "b", name: "Weekly summary", provider: "Studio" },
  ],
  ar: [
    { id: "a", name: "التقرير الفصلي", provider: "الاستوديو" },
    { id: "b", name: "الملخص الأسبوعي", provider: "الاستوديو" },
  ],
};

type SampleProps = {
  /** The component, and the key of its known failures in the spec. */
  component: string;
  size: Size | string;
  lang: string;
  /** The token the box is as high as, without the `var()`: `--ok-control-md`. */
  token: string;
  /** Where the box is, from the sample. Left out: its first child. */
  box?: string;
  /** Measured for the baseline check: it is compared with the others of the same row. */
  baseline?: boolean;
  /** Where a chip is in the box. The chip is as high as `--ok-chip-<size>` and sits in the middle of it. */
  chip?: string;
  /** Takes a width of its own, for a field that fills its container. */
  wide?: boolean;
  children: ReactNode;
};

// The measuring script reads these attributes, so what a sample expects is written once, here.
function Sample({
  component,
  size,
  lang,
  token,
  box,
  baseline,
  chip,
  wide,
  children,
}: SampleProps) {
  return (
    <div
      lang={lang}
      title={component}
      data-geo={component}
      data-size={size}
      data-lang={lang}
      data-token={token}
      data-box={box}
      data-chip={chip}
      data-chip-token={chip ? token.replace("--ok-control-", "--ok-chip-") : undefined}
      data-baseline={baseline ? "" : undefined}
      className={wide ? "flex w-96 max-w-full" : "flex"}
    >
      {children}
    </div>
  );
}

// A date field comes in a frame that also holds its error: the box is the field in it.
const FRAMED = ":scope > * > :first-child";

const control = (size: Size) => `--ok-control-${size.token}`;

function Controls({ lang, size }: { lang: Lang; size: Size }) {
  const words = WORDS[lang];
  const token = control(size);
  const name = (what: string) => `${what} ${size.name}`;
  return (
    <>
      {/* One row, aligned on the centers: what a toolbar of the four does. */}
      <div className="flex flex-nowrap items-center gap-3" data-geo-row={`${size.name}-${lang}`}>
        <Sample component="button" size={size.name} lang={lang} token={token} baseline>
          <Button size={size.button}>
            <Icon icon={DownloadIcon} data-icon="inline-start" />
            {words.label}
          </Button>
        </Sample>
        <Sample component="input" size={size.name} lang={lang} token={token} baseline>
          <Input
            size={size.field}
            aria-label={name("Input")}
            defaultValue={words.value}
            icon={<Icon icon={SearchIcon} />}
          />
        </Sample>
        <Sample component="select" size={size.name} lang={lang} token={token} baseline>
          <Select size={size.field} defaultValue={words.option}>
            <SelectTrigger aria-label={name("Select")} />
            <SelectContent>
              {OPTIONS[lang].map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Sample>
        <Sample component="segmented" size={size.name} lang={lang} token={token} baseline>
          <Segmented
            size={size.field}
            aria-label={name("View")}
            defaultValue="two"
            options={[
              { value: "one", label: words.tag },
              { value: "two", label: words.label },
            ]}
          />
        </Sample>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Sample component="button-icon" size={size.name} lang={lang} token={token}>
          <Button size={size.icon} aria-label={name("Download")}>
            <Icon icon={DownloadIcon} />
          </Button>
        </Sample>
        <Sample component="button-text" size={size.name} lang={lang} token={token}>
          <Button size={size.button} variant="secondary">
            {words.label}
          </Button>
        </Sample>
        <Sample component="confirm-button" size={size.name} lang={lang} token={token}>
          <ConfirmButton size={size.field} label={words.label} onConfirm={() => {}} />
        </Sample>
        <Sample component="split-button" size={size.name} lang={lang} token={token}>
          <SplitButton
            size={size.field}
            items={[{ value: "one", label: words.option }]}
            menuLabel={name("More")}
          >
            {words.label}
          </SplitButton>
        </Sample>
        <Sample component="date-input" size={size.name} lang={lang} token={token} box={FRAMED}>
          <DateInput size={size.field} aria-label={name("Date")} />
        </Sample>
        <Sample component="date-picker" size={size.name} lang={lang} token={token} box={FRAMED}>
          <DatePicker size={size.field} aria-label={name("Date picker")} />
        </Sample>
        <Sample
          component="tag-input"
          size={size.name}
          lang={lang}
          token={token}
          chip="[data-slot=combobox-chip]"
        >
          <TagInput
            size={size.field}
            aria-label={name("Tags")}
            defaultValue={[words.tag]}
            onValueChange={() => {}}
          />
        </Sample>
        <Sample
          component="select-multiple"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=select-field]"
          chip="[data-slot=combobox-chip]"
        >
          <Select
            combobox
            multiple
            size={size.field}
            items={OPTIONS[lang]}
            defaultValue={[OPTIONS[lang][0]!]}
            placeholder={WORDS[lang].placeholder}
          >
            <SelectTrigger aria-label={name("Select several")} className="w-96" />
            <SelectContent />
          </Select>
        </Sample>
        <Sample component="mention-input" size={size.name} lang={lang} token={token}>
          <MentionInput
            multiline={false}
            size={size.field}
            aria-label={name("Mention")}
            defaultValue={{ text: words.value, mentions: [] }}
            triggers={[{ char: "@", type: "person", items: PEOPLE[lang] }]}
          />
        </Sample>
        <Sample
          component="morph-select"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=select-field]"
        >
          <Select
            morph
            size={size.field}
            label={name("Morph")}
            hideLabel
            defaultValue={OPTIONS[lang][0]}
            items={OPTIONS[lang].map((option) => ({ value: option, label: option }))}
          />
        </Sample>
        <Sample component="color-picker" size={size.name} lang={lang} token={token}>
          <ColorPicker
            popover
            size={size.field}
            aria-label={name("Color")}
            defaultValue="#3b82f6"
          />
        </Sample>
        <Sample component="model-picker" size={size.name} lang={lang} token={token}>
          <ModelPicker
            size={size.field}
            models={MODELS[lang]}
            defaultValue="a"
            aria-label={name("Model")}
          />
        </Sample>
        <Sample component="scrub-input" size={size.name} lang={lang} token={token}>
          <ScrubInput
            size={size.field}
            aria-label={name("Amount")}
            label={words.label}
            defaultValue={40}
          />
        </Sample>
        <Sample
          component="number-input"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=input-group]"
        >
          <NumberInput size={size.field} aria-label={name("Quantity")} defaultValue={40} stepper />
        </Sample>
        <Sample component="password-field" size={size.name} lang={lang} token={token}>
          <PasswordField
            size={size.field}
            aria-label={name("Password")}
            defaultValue={WORDS[lang].secret}
          />
        </Sample>
        <Sample
          component="phone-input"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=input-group]"
        >
          <PhoneInput size={size.field} aria-label={name("Phone")} defaultValue="+966512345678" />
        </Sample>
        <Sample
          component="pagination"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=pagination-link]"
        >
          <Pagination
            aria-label={name("Pagination")}
            pageCount={5}
            defaultPage={2}
            size={size.field}
          />
        </Sample>
        {/* A placeholder for a control is as high as the control it stands for. */}
        <Sample component="skeleton" size={size.name} lang={lang} token={token}>
          <Skeleton size={size.token} className="w-24" />
        </Sample>
        <Sample
          component="expanding-field"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=expanding-field-box]"
        >
          <ExpandingInput>
            <SearchInput aria-label={name(words.label)} size={size.field} />
          </ExpandingInput>
        </Sample>
        {/* The trigger of a Menubar and the one of a NavigationMenu sit on the control ladder. */}
        <Sample
          component="menubar-trigger"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=menu-trigger]"
        >
          <Menubar size={size.field} surface="bare" aria-label={name("Menu bar")}>
            <Menu>
              <MenuTrigger>{words.label}</MenuTrigger>
              <MenuContent>
                <MenuItem value="one">{words.option}</MenuItem>
              </MenuContent>
            </Menu>
          </Menubar>
        </Sample>
        <Sample
          component="nav-trigger"
          size={size.name}
          lang={lang}
          token={token}
          box="[data-slot=navigation-menu-trigger]"
        >
          <NavigationMenu size={size.field} aria-label={name("Navigation")}>
            <NavigationMenuList>
              <NavigationMenuItem value="guides">
                <NavigationMenuTrigger>{words.label}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href="#one">{words.option}</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </Sample>
      </div>

      {/* A prompt input is measured by its send button, the one primary control in it: it is an icon
          Button of the field's own rung. The box and the words around it are the field's, checked
          by the unit tests. */}
      <div className="flex flex-wrap items-start gap-3">
        {(["soft", "bare"] as const).map((variant) => (
          <Sample
            key={variant}
            component={variant === "soft" ? "prompt-input" : "prompt-input-bare"}
            size={size.name}
            lang={lang}
            token={token}
            box="button[data-status]"
            wide
          >
            <PromptInput size={size.field} variant={variant} onSubmit={() => {}}>
              <PromptInputTextarea aria-label={name("Message")} placeholder={words.value} />
              <PromptInputFooter>
                <PromptInputTools>
                  <PromptInputAction label={name("Attach")}>
                    <Icon icon={AttachmentIcon} />
                  </PromptInputAction>
                </PromptInputTools>
                <PromptInputSubmit />
              </PromptInputFooter>
            </PromptInput>
          </Sample>
        ))}
      </div>
    </>
  );
}

function Badges({ lang }: { lang: Lang }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {BADGE_SIZES.map((size) => (
        <Sample
          key={size.name}
          component="badge"
          size={size.name}
          lang={lang}
          token={`--ok-badge-${size.token}`}
        >
          <Badge size={size.badge}>
            <Icon icon={SearchIcon} data-icon="inline-start" />
            {WORDS[lang].tag}
          </Badge>
        </Sample>
      ))}
    </div>
  );
}

// One line of text per script Estedad draws (and the scripts it does not, which the browser draws in a
// system font), each in a Button, an Input and a Badge at every size. `lang` is what a page would say
// for it. Words with descenders and low bowls on purpose: the spec centers the band of the script, not
// the ink, so what hangs below the line does not move a box. A line that mixes two scripts is the case
// of one script inside the other's page.
export const SCRIPT_SAMPLES = [
  { id: "latin", lang: "en", text: "Copy page" },
  { id: "latin-ext", lang: "fr", text: "Café Ñandú Ångström" },
  { id: "figures", lang: "en", text: "2026 1,240" },
  { id: "arabic", lang: "ar", text: "التقرير الفصلي" },
  { id: "arabic-short", lang: "ar", text: "حفظ" },
  { id: "persian", lang: "fa", text: "پیام‌های چگونه" },
  { id: "urdu", lang: "ur", text: "ٹھنڈی ہوا میں" },
  { id: "arabic-figures", lang: "ar", text: "٢٠٢٦ ١٢٤٠" },
  { id: "persian-figures", lang: "fa", text: "۱۴۰۵ ۱۲۴۰" },
  { id: "latin-in-arabic", lang: "ar", text: "ملف OKUI الجديد" },
  { id: "arabic-in-latin", lang: "en", text: "Save حفظ file" },
  { id: "cyrillic", lang: "ru", text: "Привет, мир" },
  { id: "greek", lang: "el", text: "Γειά σου Κόσμε" },
  { id: "hebrew", lang: "he", text: "שלום עולם" },
  { id: "chinese", lang: "zh", text: "你好世界" },
  { id: "japanese", lang: "ja", text: "こんにちは" },
  { id: "devanagari", lang: "hi", text: "नमस्ते दुनिया" },
] as const;

function ScriptSamples() {
  return (
    <div className="flex flex-col gap-3">
      {SCRIPT_SAMPLES.map(({ id, lang, text }) => (
        <div key={id} className="flex flex-col gap-2">
          <h4 className="text-xs text-muted-foreground">{id}</h4>
          {SIZES.map((size) => (
            <div
              key={size.name}
              className="flex flex-wrap items-center gap-3"
              data-geo-row={`${id}-${size.name}`}
            >
              <Sample
                component={`script-button/${id}`}
                size={size.name}
                lang={lang}
                token={control(size)}
                baseline
              >
                <Button size={size.button}>{text}</Button>
              </Sample>
              <Sample
                component={`script-input/${id}`}
                size={size.name}
                lang={lang}
                token={control(size)}
                baseline
              >
                <Input size={size.field} aria-label={`${id} ${size.name}`} defaultValue={text} />
              </Sample>
              {BADGE_SIZES.filter((badge) => badge.name === size.name).map((badge) => (
                <Sample
                  key={badge.name}
                  component={`script-badge/${id}`}
                  size={badge.name}
                  lang={lang}
                  token={`--ok-badge-${badge.token}`}
                >
                  <Badge size={badge.badge}>{text}</Badge>
                </Sample>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// The rows of a list: the options of every field that opens one, which show when it is open, a Menu's
// items, a Command's, which are always there, and a Trigger menu's, which open at the caret. The spec
// opens each (`data-rows-of` says how) and measures the rows against `--ok-row-*`, which a field size
// reads through `rowSize`: `xs` and `sm` the first rung, `lg` and above the last. For a Menu it also
// reads where the check and the dot of a row sit.
function Rows({ lang }: { lang: Lang }) {
  const options = OPTIONS[lang];
  return (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.flatMap((size) => [
        <div
          key={`select-${size.name}`}
          lang={lang}
          data-rows={size.name}
          data-rows-of="select"
          data-lang={lang}
          className="flex"
        >
          <Select size={size.field} defaultValue={options[0]}>
            <SelectTrigger aria-label={`Rows ${size.name}`} />
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>,
        <div
          key={`combobox-${size.name}`}
          lang={lang}
          data-rows={size.name}
          data-rows-of="select-combobox"
          data-lang={lang}
          className="flex"
        >
          <Select combobox size={size.field} items={options} defaultValue={options[0]}>
            <SelectTrigger aria-label={`Combobox rows ${size.name}`} />
            <SelectContent />
          </Select>
        </div>,
        <div
          key={`morph-${size.name}`}
          lang={lang}
          data-rows={size.name}
          data-rows-of="morph-select"
          data-lang={lang}
          className="flex"
        >
          <Select
            morph
            size={size.field}
            label={`Morph rows ${size.name}`}
            hideLabel
            defaultValue={options[0]}
            items={options.map((option) => ({ value: option, label: option }))}
          />
        </div>,
        <div
          key={`tag-${size.name}`}
          lang={lang}
          data-rows={size.name}
          data-rows-of="tag-input"
          data-lang={lang}
          className="flex"
        >
          <TagInput
            size={size.field}
            aria-label={`Tag rows ${size.name}`}
            suggestions={options}
            onValueChange={() => {}}
          />
        </div>,
        <div
          key={`mention-${size.name}`}
          lang={lang}
          data-rows={size.name}
          data-rows-of="mention-input"
          data-lang={lang}
          className="flex"
        >
          <MentionInput
            multiline={false}
            size={size.field}
            aria-label={`Mention rows ${size.name}`}
            triggers={[{ char: "@", type: "person", items: PEOPLE[lang] }]}
          />
        </div>,
      ])}
    </div>
  );
}

function MenuRows({ lang, size }: { lang: Lang; size: RowSize }) {
  const words = WORDS[lang];
  return (
    <div lang={lang} data-rows={size.name} data-rows-of="menu" data-lang={lang} className="flex">
      <Menu size={size.row}>
        <MenuTrigger render={<Button variant="secondary" size={size.button} />}>
          {`Menu ${size.name}`}
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="one">
            <MenuItemIcon>
              <Icon icon={DownloadIcon} />
            </MenuItemIcon>
            {words.label}
          </MenuItem>
          <MenuItem value="two" shortcut="mod+s">
            {words.option}
          </MenuItem>
          <MenuSeparator />
          <MenuCheckboxItem value="three" defaultChecked>
            {words.value}
          </MenuCheckboxItem>
          <MenuRadioGroup defaultValue="a">
            <MenuGroupLabel>{words.tag}</MenuGroupLabel>
            <MenuRadioItem value="a">{words.label}</MenuRadioItem>
            <MenuRadioItem value="b">{words.option}</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem value="four" destructive>
            {words.tag}
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}

function CommandRows({ lang, size }: { lang: Lang; size: RowSize }) {
  const words = WORDS[lang];
  return (
    <div
      lang={lang}
      data-rows={size.name}
      data-rows-of="command"
      data-lang={lang}
      className="flex w-72"
    >
      <Command size={size.row} className="[--ok-command-list-height:14rem]">
        <CommandInput aria-label={`Command ${size.name}`} />
        <CommandList>
          <CommandGroup>
            <CommandItem value="one">
              <CommandItemIcon>
                <Icon icon={DownloadIcon} />
              </CommandItemIcon>
              {words.label}
            </CommandItem>
            <CommandItem value="two" shortcut="mod+p">
              {words.option}
              <CommandShortcut />
            </CommandItem>
            <CommandItem value="three" destructive>
              {words.tag}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  );
}

function TriggerMenuRows({ lang, size }: { lang: Lang; size: RowSize }) {
  const people = OPTIONS[lang].map((label) => ({ value: label, label }));
  return (
    <div
      lang={lang}
      data-rows={size.name}
      data-rows-of="trigger-menu"
      data-lang={lang}
      className="flex"
    >
      <TriggerMenu size={size.field} triggers={[{ char: "@", items: people }]}>
        <TriggerMenuInput aria-label={`Trigger menu ${size.name}`} placeholder="@" />
      </TriggerMenu>
    </div>
  );
}

function RowLists({ lang }: { lang: Lang }) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      {ROW_SIZES.map((size) => (
        <MenuRows key={`menu-${size.name}`} lang={lang} size={size} />
      ))}
      {ROW_SIZES.map((size) => (
        <TriggerMenuRows key={`trigger-menu-${size.name}`} lang={lang} size={size} />
      ))}
      {ROW_SIZES.map((size) => (
        <CommandRows key={`command-${size.name}`} lang={lang} size={size} />
      ))}
    </div>
  );
}

// A placeholder next to what it stands for: the spec reads the two boxes of each pair and holds them
// to one size. A control is a Button of the rung, an avatar is an Avatar, and a paragraph is as many
// lines of text of the same step of the type scale. The pair's first child is the real thing.
const TEXT_STEPS = [
  { size: "sm", step: "ok-step-xs" },
  { size: "default", step: "ok-step-sm" },
  { size: "lg", step: "ok-step-base" },
] as const;
const AVATAR_SIZES = [
  { skeleton: "sm", avatar: "sm" },
  { skeleton: "md", avatar: "default" },
  { skeleton: "lg", avatar: "lg" },
  { skeleton: "xl", avatar: "xl" },
] as const;

// A handle with a grip, on a line that runs up and down and on one that runs across. The grip is
// centered on the line, whatever the direction of the page.
function ResizableHandles({ lang }: { lang: Lang }) {
  return (
    <div lang={lang} className="flex flex-wrap gap-6" aria-label="Resizable handles">
      {(["horizontal", "vertical"] as const).map((orientation) => (
        <div
          key={orientation}
          data-resizable-pair={orientation}
          data-lang={lang}
          className="h-32 w-64"
        >
          <Resizable orientation={orientation}>
            <ResizablePanel defaultSize={50} />
            <ResizableHandle withHandle aria-label={orientation} />
            <ResizablePanel defaultSize={50} />
          </Resizable>
        </div>
      ))}
    </div>
  );
}

function SkeletonPairs({ lang }: { lang: Lang }) {
  const words = WORDS[lang];
  const lines = [words.value, words.option, words.tag];
  return (
    <div lang={lang} className="flex flex-col gap-4" aria-label="Skeletons">
      <div className="flex flex-wrap items-end gap-6">
        {SIZES.map((size) => (
          <div
            key={size.name}
            data-skeleton-pair={`control/${size.name}`}
            data-lang={lang}
            className="flex flex-col gap-2"
          >
            <Button size={size.button}>{words.label}</Button>
            <Skeleton size={size.token} className="w-full" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-6">
        {AVATAR_SIZES.map((size) => (
          <div
            key={size.skeleton}
            data-skeleton-pair={`avatar/${size.skeleton}`}
            data-lang={lang}
            className="flex flex-col gap-2"
          >
            <Avatar size={size.avatar} name={words.value} />
            <Skeleton shape="avatar" size={size.skeleton} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-6">
        {TEXT_STEPS.map(({ size, step }) => (
          <div
            key={size}
            data-skeleton-pair={`text/${size}`}
            data-lang={lang}
            className="flex w-64 flex-col gap-2"
          >
            <p className={`ok-text ${step}`}>
              {lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <SkeletonText lines={3} size={size} />
          </div>
        ))}
      </div>
    </div>
  );
}

// The chart frame: a line chart on its panel, with its axes, its legend and its tooltip. The spec
// measures the type of the ticks, the shadow of the panel and of the tooltip, and that nothing inside
// the panel casts a shadow of its own. Fixed rows, so every view draws the same chart.
const CHART_ROWS = Array.from({ length: 12 }, (_, index) => ({
  date: new Date(Date.UTC(2026, index, 1)),
  visits: Math.round(1200 + 260 * Math.sin(index / 2) + index * 40),
  signups: Math.round(420 + 90 * Math.cos(index / 3) + index * 12),
}));

function ChartFrame() {
  return (
    <section aria-label="Chart frame" data-chart-frame className="flex max-w-2xl flex-col gap-3">
      <h2 className="text-lg font-semibold">Chart frame</h2>
      <LineChart data={CHART_ROWS} aria-label="Visits and signups" surface height={240}>
        <Grid />
        <Line dataKey="visits" label="Visits" />
        <Line dataKey="signups" label="Signups" />
        <XAxis />
        <YAxis />
        <ChartTooltip />
        <Legend />
      </LineChart>
    </section>
  );
}

// A message pair and a question, for the spec that reads their fills and shadows. Not measured
// against a ladder: a turn has no height of its own. The question sits in a card, so it is bare.
function Conversation({ lang }: { lang: Lang }) {
  const words = WORDS[lang];
  return (
    <div
      lang={lang}
      data-conversation={lang}
      className="flex max-w-lg flex-col gap-4"
      aria-label="Conversation"
    >
      <div data-conversation-pair className="flex flex-col gap-4">
        <Message from="user">
          <MessageContent>{words.value}</MessageContent>
        </Message>
        <Message from="assistant">
          <MessageContent>{words.option}</MessageContent>
        </Message>
      </div>
      <Card>
        <CardContent data-conversation-question>
          <Question
            variant="bare"
            title={words.value}
            options={[
              { value: "one", label: words.tag },
              { value: "two", label: words.label },
            ]}
            state="asking"
            onSubmit={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  );
}

// The blocks of an AI reply, for the spec that reads their rows, their middles and how many boxes are
// stacked in them. A code block, a question that asks for a person's say and a table, each on the page
// (the lab's own surface) and the first two again inside a card, where they are `bare`. The Arabic
// section draws the same blocks with Arabic words; code stays left to right whatever the page does.
const BLOCK_CODE = `const total = items.length;
const done = items.filter(Boolean).length;
return done / total;`;

const BLOCK_TABLE: Record<Lang, string> = {
  en: "| Name | Total | Status |\n| --- | ---: | :---: |\n| Alpha | 12 | Done |\n| Beta | 34 | Open |\n| Gamma | 56 | Done |\n| Delta | 78 | Open |",
  ar: "| الاسم | المجموع | الحالة |\n| --- | ---: | :---: |\n| ألفا | 12 | تم |\n| بيتا | 34 | مفتوح |\n| غاما | 56 | تم |\n| دلتا | 78 | مفتوح |",
};

function AiBlocks({ lang }: { lang: Lang }) {
  const words = WORDS[lang];
  return (
    <div lang={lang} data-blocks={lang} className="flex max-w-lg flex-col gap-4">
      <div data-block="code">
        <Code
          code={BLOCK_CODE}
          filename="total.ts"
          language="ts"
          lineNumbers
          diff={{ added: [3] }}
        />
      </div>
      <div data-block="code-sm">
        <Code code={BLOCK_CODE} filename="total.ts" language="ts" size="sm" />
      </div>
      <div data-block="confirmation">
        <Confirmation
          name="delete_files"
          title={words.value}
          description={words.option}
          destructive
        />
      </div>
      <Card>
        <CardContent data-block="confirmation-card" className="flex flex-col gap-3">
          <Confirmation
            variant="bare"
            name="delete_files"
            title={words.value}
            description={words.option}
          >
            <Code
              variant="bare"
              code={BLOCK_CODE}
              filename="total.ts"
              language="ts"
              diff={{ added: [3] }}
            />
          </Confirmation>
        </CardContent>
      </Card>
      <div data-block="markdown">
        <Markdown>{BLOCK_TABLE[lang]}</Markdown>
      </div>
      <div data-block="markdown-sm">
        <Markdown size="sm">{BLOCK_TABLE[lang]}</Markdown>
      </div>
    </div>
  );
}

// Every size of every control that takes one, side by side, in English and in Arabic. This is a lab
// page: the geometry spec reads it in light and dark, left to right and right to left, and the
// measured numbers are the review. Change the color mode and the direction in Preview settings.
export function Fixtures() {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-10 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Geometry</h1>
        <p className="text-sm text-muted-foreground">
          The size ladders, measured: control heights, text baselines, icon boxes, clipped text and
          list rows, per size, in English and Arabic.
        </p>
      </header>
      {LANGS.map((lang) => (
        <section
          key={lang}
          aria-label={lang === "en" ? "English" : "Arabic"}
          className="flex flex-col gap-6"
        >
          <h2 className="text-lg font-semibold">{lang === "en" ? "English" : "Arabic"}</h2>
          {SIZES.map((size) => (
            <div key={size.name} className="flex flex-col gap-3">
              <h3 className="text-sm text-muted-foreground">{size.name}</h3>
              <Controls lang={lang} size={size} />
            </div>
          ))}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-muted-foreground">Badges</h3>
            <Badges lang={lang} />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-muted-foreground">List rows</h3>
            <Rows lang={lang} />
            <RowLists lang={lang} />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-muted-foreground">Placeholders and what they stand for</h3>
            <SkeletonPairs lang={lang} />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-muted-foreground">Resizable handles</h3>
            <ResizableHandles lang={lang} />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-muted-foreground">Messages and a question</h3>
            <Conversation lang={lang} />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-muted-foreground">AI blocks</h3>
            <AiBlocks lang={lang} />
          </div>
        </section>
      ))}
      <section aria-label="Scripts" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Scripts</h2>
        <ScriptSamples />
      </section>
      <ChartFrame />
    </main>
  );
}

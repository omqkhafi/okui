// SPDX-License-Identifier: Apache-2.0
import { allElements, attr, type Placed } from "./jsx";

// The four agent-operability rules of AGENTS.md, read statically from the JSX of a shipped file.
// What each check proves and what it cannot is written in the header of agent-contract.test.ts.

export type RuleId = 1 | 2 | 3 | 4;
export type Violation = { rule: RuleId; line: number; tag: string; message: string };

// A handler that makes an element something a person clicks. Pointer events (`onPointerDown`) are not
// here: charts, sliders and the signature pad use them to drag and draw, which is not a click.
const CLICK = new Set([
  "onClick",
  "onClickCapture",
  "onDoubleClick",
  "onAuxClick",
  "onMouseDown",
  "onMouseUp",
  "onTouchStart",
  "onTouchEnd",
]);
const KEYS = new Set(["onKeyDown", "onKeyUp", "onKeyPress"]);

// Roles a person operates. `group`, `img`, `presentation`, `status` and the like do not count.
const WIDGET_ROLES = new Set([
  "button",
  "link",
  "checkbox",
  "switch",
  "radio",
  "tab",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "option",
  "slider",
  "spinbutton",
  "textbox",
  "searchbox",
  "combobox",
  "listbox",
  "treeitem",
  "scrollbar",
]);

// Lowercase tags with their own meaning to a browser: not "non-semantic" in rule 1.
const SEMANTIC = new Set([
  "button",
  "a",
  "input",
  "select",
  "textarea",
  "summary",
  "option",
  "label",
  "form",
  "details",
  "dialog",
]);

// Components that are controls, by the end of their name (`Button`, `ComboboxClear`, `P.Clear`,
// `DrawerClosePrimitive`). A closed list by name: a control called something else is not seen.
const CONTROL_TAG =
  /(Button|Trigger|Close|Remove|Clear|Previous|Next|Toggle|Link|EyeDropper)(Primitive)?$/;

// A handler that only stops the event does nothing a person could press for.
const INERT_HANDLER = /^\(?\s*(\w+)\s*\)?\s*=>\s*\1\.(preventDefault|stopPropagation)\(\)$/;

// What counts as a picture and not as a label: `<Icon />`, `<CheckIcon />`, `<svg>`.
const isPicture = (tag: string) => tag === "svg" || tag === "Icon" || tag.endsWith("Icon");

function nativeTag(tag: string): string | undefined {
  // `m.div` and `motion.div` are the motion version of a `div`.
  const name = tag.replace(/^(m|motion)\./, "");
  return /^[a-z][a-z0-9]*$/.test(name) ? name : undefined;
}

/** `aria-hidden`, `hidden` and `type="hidden"` take an element out of what assistive technology reads. */
function isHiddenFromPeople(element: Placed): boolean {
  const hidden = attr(element, "aria-hidden");
  if (hidden && (hidden.kind === "none" || hidden.source === "true")) return true;
  if (attr(element, "hidden")) return true;
  const type = attr(element, "type");
  return element.tag === "input" && type?.kind === "string" && type.source === "hidden";
}

function roleOf(element: Placed): string | undefined {
  const role = attr(element, "role");
  return role?.kind === "string" ? role.source : undefined;
}

/**
 * Whether the element has a source for its accessible name written on it: `aria-label`,
 * `aria-labelledby`, a spread of props (the caller may pass one), text, an expression or an element
 * that is not a picture. It does not prove the name is not empty when the page runs.
 */
function hasNameSource(element: Placed): boolean {
  for (const a of element.attrs) {
    if (a.name === "..." || a.name === "aria-labelledby") return true;
    if (a.name === "aria-label" && !(a.kind === "string" && a.source.trim() === "")) return true;
    // `<MenuTrigger render={<Button aria-label="…" />}>`: the element it renders carries the name.
    if (a.name === "render" && a.elements.some((inner) => hasNameSource(inner as Placed)))
      return true;
  }
  return element.children.some(
    (child) => child.type !== "element" || !isPicture(child.element.tag),
  );
}

export function checkSource(source: string): Violation[] {
  const out: Violation[] = [];
  const elements = allElements(source);

  for (const element of elements) {
    const native = nativeTag(element.tag);
    const role = roleOf(element);
    const add = (rule: RuleId, message: string) =>
      out.push({ rule, line: element.line, tag: element.tag, message });

    // Rule 1: a click handler on an element that says nothing about being a control.
    if (
      native &&
      !SEMANTIC.has(native) &&
      element.attrs.some((a) => CLICK.has(a.name) && !INERT_HANDLER.test(a.source))
    ) {
      const widget = role !== undefined && WIDGET_ROLES.has(role);
      if (!widget || !element.attrs.some((a) => KEYS.has(a.name))) {
        add(
          1,
          `<${element.tag}> has a click handler but is not a control with a role and a key handler`,
        );
      }
    }

    // Rule 2: a name for what a person operates. A part given as `render={<button />}` takes its
    // name from the component it is rendered by, which is checked on its own.
    const operated =
      native !== undefined &&
      (["button", "a", "input", "select", "textarea", "summary"].includes(native) ||
        (role !== undefined && WIDGET_ROLES.has(role)));
    if (operated && element.via !== "render" && !isHiddenFromPeople(element)) {
      const wrapped =
        element.parent?.tag === "label" && ["input", "select", "textarea"].includes(native);
      if (!wrapped && !hasNameSource(element)) {
        add(2, `<${element.tag}> has no aria-label, aria-labelledby, text or props to name it`);
      }
    }
    if (native === undefined && CONTROL_TAG.test(element.tag) && element.children.length > 0) {
      const onlyPictures = element.children.every(
        (c) => c.type === "element" && isPicture(c.element.tag),
      );
      if (onlyPictures && !hasNameSource(element)) {
        add(2, `<${element.tag}> holds only an icon and has no aria-label or aria-labelledby`);
      }
    }

    // Rule 3: a link is the `render` of a Button.
    if (native === "a" && !(element.via === "render" && element.parent?.tag === "Button")) {
      add(3, `<${element.tag}> is not the render of a Button`);
    }

    // Rule 4: where the file itself says an action is destructive.
    const variant = attr(element, "variant");
    const opts = attr(element, "agentConfirm");
    if (
      element.tag === "Button" &&
      variant !== undefined &&
      (variant.kind === "string"
        ? variant.source === "destructive"
        : variant.source.includes('"destructive"')) &&
      opts?.source === "false"
    ) {
      add(4, `<Button variant destructive> turns agentConfirm off`);
    }
    const confirm = attr(element, "data-agent-confirm");
    if (confirm && confirm.kind === "string") {
      add(
        4,
        `data-agent-confirm is the literal "${confirm.source}", not a string from messages.ts`,
      );
    }
  }

  // Rule 4, per file: a file that declares a destructive prop or tone must wire the attribute, on
  // an element of its own or through a Button, which adds it for the destructive variant.
  const vocabulary =
    /destructive\??\s*:\s*boolean|tone\??\s*:[^;\n]*"danger"|variant === "destructive"/.test(
      stripComments(source),
    );
  if (vocabulary) {
    const carries = elements.some((e) => attr(e, "data-agent-confirm") !== undefined);
    const throughButton =
      elements.some((e) => /Button$/.test(e.tag)) &&
      /variant[:=]\s*[^,\n]*"destructive"/.test(stripComments(source));
    if (!carries && !throughButton) {
      out.push({
        rule: 4,
        line: 1,
        tag: "(file)",
        message:
          "declares a destructive prop or tone but no data-agent-confirm and no destructive Button",
      });
    }
  }

  return out;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

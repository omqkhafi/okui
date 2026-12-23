// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  announce,
  createInlineEdit,
  isComposing,
  type InlineEdit as InlineEditEngine,
  type Store,
} from "@ui-sdk/core";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  useReducedMotion,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input, type InputProps } from "@/components/okui/input";
import { Loader } from "@/components/okui/loader";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Textarea, type TextareaProps } from "@/components/okui/textarea";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { EditIcon } from "@/lib/okui/icons/edit";
import {
  inlineEditProblem,
  isThenable,
  normalizeInlineText,
  saveFailureMessage,
  type InlineEditRules,
} from "@/lib/okui/inline-edit";
import { useFeedback } from "@/lib/okui/feedback";
import { CONTROL_FOCUS } from "@/lib/okui/look-maps";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type Variant = FieldVariant;
type ActivationMode = "click" | "dblclick" | "focus" | "button";
type HeadingTag = "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
type FieldType = "text" | "email" | "tel" | "url";

/** A choice of the `select` editor. */
type InlineEditOption = { value: string; label: string; disabled?: boolean };

/** What an editor of your own is given. Spread `props` on the element that holds the text. */
type InlineEditEditorContext = {
  /** The text being written. It starts as the saved value each time editing opens. */
  value: string;
  setValue: (next: string) => void;
  /** Saves `next`, or the text being written when it is omitted. */
  commit: (next?: string) => void;
  /** Closes the editor and keeps the saved value. */
  cancel: () => void;
  /** True while a save is running. The field should not change then. */
  saving: boolean;
  /** The problem with the last attempt to save, or `null`. */
  error: string | null;
  /** Ready for the element that holds the text: its ref (focus goes there when editing opens), its
   * name, its invalid state, the error it is described by, and Enter and Escape. */
  props: {
    ref: React.RefCallback<HTMLElement>;
    "aria-label": string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
    "aria-busy": true | undefined;
  };
  size: Size;
  variant: Variant;
  focusRing: boolean;
  focusLine: boolean;
};

type InlineEditProps = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue" | "onChange" | "onSelect" | "onError"
> & {
  /** The saved text. Give it with `onValueChange` to own it. */
  value?: string;
  /** The saved text to start with, when the value is not owned. */
  defaultValue?: string;
  /** Runs with the new text once it is saved, and with the old one when a save is rolled back. */
  onValueChange?: (value: string) => void;
  /** Whether the editor is open. Give it with `onEditingChange` to own it. */
  editing?: boolean;
  /** Starts with the editor open, when it is not owned. */
  defaultEditing?: boolean;
  /** Runs when the editor opens or closes. */
  onEditingChange?: (editing: boolean) => void;
  /**
   * Persists the new text. Return a promise to show that it is saving: the editor stays open and
   * waits (or, with `optimistic`, closes at once). A promise that rejects keeps the editor open with
   * the message of the error, or rolls the text back with `optimistic`.
   */
  onSave?: (next: string) => void | Promise<unknown>;
  /** The name of the field, for a screen reader: "Project name". The button says it with the text. */
  label?: string;
  /** Shown, muted, when there is no text, both on the button and in the field. */
  placeholder?: string;
  /** The element that holds the text, so a title can stay a heading. Default `span`. */
  as?: HeadingTag;
  /** The height, from `xs` to `2xl`, as on an Input. Default `"default"`. */
  size?: Size;
  /** The look of the field: `soft` (default), a fill with no edge, or `bare`, with no box, as on every
   * text field. */
  variant?: Variant;
  /** Adds the soft halo around the field's focus mark. Off by default, as on every text field. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while the editor has the keyboard focus. */
  focusLine?: boolean;
  /** Fills the width of its container. Omitted, it is as wide as its text. */
  fullWidth?: boolean;
  /** A Textarea in place of the Input: Enter saves and Shift+Enter adds a line. */
  multiline?: boolean;
  /** A Select in place of the Input: choosing an option saves it. */
  options?: readonly InlineEditOption[];
  /** An editor of your own, in place of the Input. It wins over `options` and `multiline`. */
  renderEditor?: (editor: InlineEditEditorContext) => React.ReactNode;
  /** What is shown for a value, in place of the text itself. A name for a screen reader still
   * comes from the text. */
  renderValue?: (value: string) => React.ReactNode;
  /**
   * What starts editing: a `click` (default), a `dblclick`, `focus` on the button, or only the
   * `button` of its own. Enter and F2 on the focused text start it in all but `button`.
   */
  activationMode?: ActivationMode;
  /** Whether leaving the field saves it. On by default; off, the field stays open until Enter,
   * Escape or a button. */
  submitOnBlur?: boolean;
  /** Shows a button that saves and a button that cancels, at the end of the field. With them, Tab
   * moves to the buttons instead of saving. */
  controls?: boolean;
  /** Closes at once on a save that returns a promise and shows the new text with a spinner. If
   * it fails, the old text comes back and the editor opens again with what was written. */
  optimistic?: boolean;
  /** Selects all the text when editing opens. On by default; off, the caret goes to the end. */
  selectOnFocus?: boolean;
  /** Shows a pencil at the end of the text on hover and on keyboard focus (always on a touch
   * screen). On by default. */
  editIcon?: boolean;
  /** Takes the spaces off both ends before the text is checked and saved. On by default. */
  trim?: boolean;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  /** The whole text must match. A string is anchored, as a `pattern` attribute is. */
  pattern?: RegExp | string;
  /** Returns the problem in words, or nothing when the text is fine. It wins over the rules. */
  validate?: (next: string) => string | null | undefined;
  /** Shows the text and cannot be edited. */
  readOnly?: boolean;
  /** Dimmed, and cannot be edited or focused. */
  disabled?: boolean;
  /** Puts the saved text in a hidden input of this name, so a form sends it. */
  name?: string;
  /** The `form` of that hidden input. */
  form?: string;
  /** The type of the Input: `text` (default), `email`, `tel` or `url`. */
  type?: FieldType;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  /** Writes every digit typed in one numeral system, and shows them so, as on an Input. */
  numerals?: Numerals | false;
  /** Any other prop of the Input, or of the Textarea with `multiline`. */
  fieldProps?: Partial<InputProps> | Partial<TextareaProps>;
  /** Plays the short transitions. Reduced motion shortens them whatever this says. Default `true`. */
  animated?: boolean;
};

const ID = "value";
type EditState = { editing: string | null };

// The box, the radius and the padding of each size are those of an Input of the same size, so the text
// does not move between the button and the field. Component tokens (rule 13), set on the root and
// written in full so Tailwind finds each class:
//   --ok-inline-edit-button   the side of the save, cancel and edit buttons, two control sizes below
//                             the field (held at `xs`), so each has the same room around it
//   --ok-inline-edit-room     the room the end of the text keeps for what sits there (set when there is some)
const VIEW_SIZE: Record<Size, { box: string; area: string; room: string }> = {
  xs: {
    box: "min-h-(--ok-control-xs) rounded-(--ok-radius-control) px-(--ok-control-xs-px)",
    area: "py-1",
    room: "[--ok-inline-edit-button:var(--ok-control-xs)]",
  },
  sm: {
    box: "min-h-(--ok-control-sm) rounded-(--ok-radius-control) px-(--ok-control-sm-px)",
    area: "py-1.5",
    room: "[--ok-inline-edit-button:var(--ok-control-xs)]",
  },
  default: {
    box: "min-h-(--ok-control-md) rounded-(--ok-radius-control) px-(--ok-control-md-px)",
    area: "py-1.5",
    room: "[--ok-inline-edit-button:var(--ok-control-xs)]",
  },
  lg: {
    box: "min-h-(--ok-control-lg) rounded-(--ok-radius-control) px-(--ok-control-lg-px)",
    area: "py-1.5",
    room: "[--ok-inline-edit-button:var(--ok-control-sm)]",
  },
  xl: {
    box: "min-h-(--ok-control-xl) rounded-(--ok-radius-control) px-(--ok-control-xl-px)",
    area: "py-1.5",
    room: "[--ok-inline-edit-button:var(--ok-control-md)]",
  },
  "2xl": {
    box: "min-h-(--ok-control-2xl) rounded-(--ok-radius-control) px-(--ok-control-2xl-px)",
    area: "py-1.5",
    room: "[--ok-inline-edit-button:var(--ok-control-lg)]",
  },
};

// The Button size of those parts, by the size of the field.
const BUTTON: Record<Size, "icon-xs" | "icon-sm" | "icon" | "icon-lg"> = {
  xs: "icon-xs",
  sm: "icon-xs",
  default: "icon-xs",
  lg: "icon-sm",
  xl: "icon",
  "2xl": "icon-lg",
};

// The text size of a field by size, at zero specificity: a class of yours on the root, like
// `text-2xl font-semibold` for a title, wins at every width, and the button and the field inherit it.
// The text is the size's, and 16px on a narrow screen below `xl`, as on an Input.
const ROOT_SIZE: Record<Size, string> = {
  xs: "[:where(&)]:text-(length:--ok-control-xs-text) [:where(&)]:leading-(--ok-control-xs-leading) [:where(&)]:max-md:text-base",
  sm: "[:where(&)]:text-(length:--ok-control-sm-text) [:where(&)]:leading-(--ok-control-sm-leading) [:where(&)]:max-md:text-base",
  default:
    "[:where(&)]:text-(length:--ok-control-md-text) [:where(&)]:leading-(--ok-control-md-leading) [:where(&)]:max-md:text-base",
  lg: "[:where(&)]:text-(length:--ok-control-lg-text) [:where(&)]:leading-(--ok-control-lg-leading) [:where(&)]:max-md:text-base",
  xl: "[:where(&)]:text-(length:--ok-control-xl-text) [:where(&)]:leading-(--ok-control-xl-leading)",
  "2xl":
    "[:where(&)]:text-(length:--ok-control-2xl-text) [:where(&)]:leading-(--ok-control-2xl-leading)",
};

// What the Input or the Textarea is told so that it takes the size of the button under it: the
// button sets the height, and the field stretches to the same box with the same text.
const FIELD_FIT =
  "h-auto min-h-0 w-full self-stretch text-[length:inherit] max-md:text-[length:inherit] font-[weight:inherit] leading-[inherit]";
const TEXT_FIT = "py-0";

// The two looks of a field, drawn on the button as far as it needs them: `soft` shows the fill of
// the field under the pointer, so the text reads as something to edit; `bare` has no box.
const VIEW_VARIANT: Record<Variant, string> = {
  soft: "hover:bg-(--ok-fill-2)",
  bare: "rounded-none px-0",
};

const FIELD_ROOM = "pe-(--ok-inline-edit-room)";

function InlineEdit({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  editing: editingProp,
  defaultEditing = false,
  onEditingChange,
  onSave,
  label,
  placeholder,
  as: Wrapper = "span",
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  fullWidth = false,
  multiline = false,
  options,
  renderEditor,
  renderValue,
  activationMode = "click",
  submitOnBlur = true,
  controls = false,
  optimistic = false,
  selectOnFocus = true,
  editIcon = true,
  trim = true,
  required,
  minLength,
  maxLength,
  pattern,
  validate,
  readOnly = false,
  disabled = false,
  name,
  form,
  type = "text",
  inputMode,
  autoComplete,
  numerals,
  fieldProps,
  animated = true,
  className,
  style,
  onBlur,
  ...rest
}: InlineEditProps) {
  const messages = useMessages();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const reduced = useReducedMotion() ?? false;
  const errorId = React.useId();

  const kind = renderEditor ? "custom" : options ? "select" : multiline ? "textarea" : "text";
  const textual = kind === "text" || kind === "textarea";
  const locked = readOnly || disabled;

  // The saved text, owned by the caller or by this component.
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const saved = valueProp ?? innerValue;
  const [innerEditing, setInnerEditing] = React.useState(defaultEditing && !locked);
  const editing = (editingProp ?? innerEditing) && !locked;
  const [draft, setDraft] = React.useState(saved);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [justSaved, setJustSaved] = React.useState(false);

  const emit = useFeedback();

  // Everything an event handler reads is read from here, so a handler made once is never stale.
  const snapshot = {
    saved,
    editing,
    editingOwned: editingProp !== undefined,
    valueOwned: valueProp !== undefined,
    onValueChange,
    onEditingChange,
    onSave,
    emit,
    rules: { required, minLength, maxLength, pattern, validate } as InlineEditRules,
    trim,
    numerals,
    optimistic,
    selectOnFocus,
    controls,
    submitOnBlur,
    kind,
    locked,
    draft,
    messages,
  };
  const latest = React.useRef(snapshot);
  React.useInsertionEffect(() => {
    latest.current = snapshot;
  });

  const rootRef = React.useRef<HTMLDivElement>(null);
  const viewRef = React.useRef<HTMLButtonElement>(null);
  const fieldRef = React.useRef<HTMLElement | null>(null);
  const pending = React.useRef(false);
  const selectOpen = React.useRef(false);
  const [listOpen, setListOpen] = React.useState(false);
  const rollback = React.useRef<string | null>(null);
  const savedTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const skipRestore = React.useRef(false);
  const skipFocusOpen = React.useRef(false);
  // Whether the engine has an edit open. The engine owns this, and the component follows it.
  const active = React.useRef<string | null>(null);
  const reopenRef = React.useRef<(text: string) => void>(() => {});

  const setEditing = React.useCallback((next: boolean) => {
    const now = latest.current;
    if (now.editing === next) return;
    now.editing = next;
    if (!now.editingOwned) setInnerEditing(next);
    now.onEditingChange?.(next);
  }, []);

  const apply = React.useCallback((next: string) => {
    const now = latest.current;
    now.saved = next;
    if (!now.valueOwned) setInnerValue(next);
    now.onValueChange?.(next);
    now.emit("success", { source: "pointer" });
  }, []);

  // The text that is fixed once written: spaces, and the numerals.
  const normalize = React.useCallback(
    (text: string) =>
      normalizeInlineText(text, { trim: latest.current.trim, numerals: latest.current.numerals }),
    [],
  );

  const settle = React.useCallback((close: () => void) => {
    pending.current = false;
    setSaving(false);
    close();
  }, []);

  const flashSaved = React.useCallback(() => {
    setJustSaved(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setJustSaved(false), 1600);
  }, []);

  // The one path every way of saving goes through. It returns whether the editor can close now.
  const attempt = React.useCallback(
    (raw: string, closeLater: () => void): boolean => {
      const now = latest.current;
      if (pending.current) return false;
      const next = normalize(raw);
      const problem = inlineEditProblem(next, now.rules, now.messages);
      if (problem) {
        setError(problem);
        return false;
      }
      setError(null);
      if (next === now.saved) return true;

      const result = now.onSave?.(next);
      if (!isThenable(result)) {
        apply(next);
        announce(now.messages.inlineEditSaved);
        flashSaved();
        return true;
      }

      pending.current = true;
      setSaving(true);
      if (now.optimistic) {
        const before = now.saved;
        rollback.current = before;
        apply(next);
        Promise.resolve(result).then(
          () => {
            settle(() => {});
            rollback.current = null;
            announce(latest.current.messages.inlineEditSaved);
            flashSaved();
          },
          (failure: unknown) => {
            settle(() => {});
            rollback.current = null;
            apply(before);
            const message = saveFailureMessage(
              failure,
              latest.current.messages.inlineEditSaveFailed,
            );
            // The editor opens again with what was written, so one press retries it.
            reopenRef.current(next);
            setError(message);
            announce(`${latest.current.messages.inlineEditRolledBack} ${message}`, {
              priority: "assertive",
            });
          },
        );
        return true;
      }
      Promise.resolve(result).then(
        () => {
          apply(next);
          settle(closeLater);
          announce(latest.current.messages.inlineEditSaved);
          flashSaved();
        },
        (failure: unknown) => {
          settle(() => {});
          const message = saveFailureMessage(failure, latest.current.messages.inlineEditSaveFailed);
          setError(message);
          announce(message, { priority: "assertive" });
          fieldRef.current?.focus();
        },
      );
      return false;
    },
    [apply, flashSaved, normalize, settle],
  );

  // One engine for the life of the component. It starts, saves, cancels and gives focus back; the
  // state it keeps is only "is an edit open", which this component stores as `editing`.
  const engineHolder = React.useRef<InlineEditEngine | null>(null);
  const getEngine = React.useCallback((): InlineEditEngine => {
    if (engineHolder.current) return engineHolder.current;
    const store = {
      get: () => ({ editing: active.current }),
      set: (patch: Partial<EditState>) => {
        const open = patch.editing != null;
        active.current = patch.editing ?? null;
        if (open) {
          setDraft(latest.current.saved);
          setError(null);
          skipRestore.current = false;
          selectOpen.current = latest.current.kind === "select";
          setListOpen(false);
        }
        setEditing(open);
      },
    } as unknown as Store<EditState>;
    engineHolder.current = createInlineEdit<EditState>(
      { store },
      {
        key: "editing",
        value: () => latest.current.saved,
        commit: (_id, text) => attempt(text, () => engineHolder.current?.cancel()),
        disabled: () => latest.current.locked,
      },
    );
    return engineHolder.current;
  }, [attempt, setEditing]);
  React.useInsertionEffect(() => {
    reopenRef.current = (text) => {
      getEngine().start(ID, { reason: "imperative", text });
    };
  }, [getEngine]);

  // Starts editing from the outside: a controlled `editing`, or `defaultEditing`.
  React.useLayoutEffect(() => {
    if (editing && active.current === null) getEngine().start(ID, { reason: "imperative" });
    if (!editing && active.current !== null) getEngine().cancel();
  }, [editing, getEngine]);

  // The text field is given to the engine when it mounts: it fills it, focuses it and selects.
  const bindField = React.useCallback(
    (el: HTMLInputElement | HTMLTextAreaElement | null) => {
      fieldRef.current = el;
      if (!el) return;
      if (active.current === null) getEngine().start(ID, { reason: "imperative" });
      const release = getEngine().bindInput(el);
      if (!latest.current.selectOnFocus) el.setSelectionRange(el.value.length, el.value.length);
      return release;
    },
    [getEngine],
  );

  // A field of your own, or a select, gets focus on its first control when editing opens.
  const bindOther = React.useCallback((el: HTMLElement | null) => {
    fieldRef.current = el;
    el?.focus({ preventScroll: true });
  }, []);

  // Back to the button when editing ends: after Enter, Escape or a button, but not when the person
  // moved on to something else. In `focus` mode the focus that comes back must not open it again.
  const wasEditing = React.useRef(editing);
  const restoredAt = React.useRef(0);
  React.useLayoutEffect(() => {
    if (wasEditing.current && !editing) {
      const here = document.activeElement;
      const lost = !here || here === document.body || rootRef.current?.contains(here);
      if (lost && !skipRestore.current && viewRef.current) {
        skipFocusOpen.current = true;
        restoredAt.current = performance.now();
        viewRef.current.focus({ preventScroll: true });
        setTimeout(() => {
          skipFocusOpen.current = false;
        }, 0);
      }
    }
    wasEditing.current = editing;
  }, [editing]);

  React.useEffect(() => () => clearTimeout(savedTimer.current), []);

  // The list of a select opens once the field has mounted, the way a press on it would, so that
  // Escape and a press outside close it.
  React.useEffect(() => {
    if (!editing || kind !== "select") return;
    const frame = requestAnimationFrame(() => setListOpen(true));
    return () => cancelAnimationFrame(frame);
  }, [editing, kind]);

  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !label) warnOnce("inlineEditNeedsLabel");
  }, [label]);

  const name_ = label ?? "";
  const shown = options?.find((option) => option.value === saved)?.label ?? saved;
  const shownText = numerals ? toNumerals(shown, numerals) : shown;
  const buttonName = (name_ ? messages.inlineEditName : messages.inlineEditNameUnlabeled)
    .replace("{label}", name_)
    .replace("{value}", shownText || placeholder || messages.inlineEditEmpty);

  const begin = React.useCallback(() => {
    if (!latest.current.locked) getEngine().start(ID, { reason: "imperative" });
  }, [getEngine]);

  // The Enter that saved a field of your own would press the button it just gave focus to: a
  // click that comes from the keyboard just after focus came back is that Enter, not a request.
  const onViewClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0 && performance.now() - restoredAt.current < 100) return;
    begin();
  };

  const cancelEdit = React.useCallback(() => {
    if (pending.current) return;
    setError(null);
    announce(latest.current.messages.inlineEditCanceled);
    getEngine().cancel();
  }, [getEngine]);

  const saveDraft = React.useCallback(
    (text: string) => {
      if (attempt(text, () => getEngine().cancel())) getEngine().cancel();
    },
    [attempt, getEngine],
  );

  const saveFromControl = () => {
    if (textual) getEngine().end("imperative");
    else saveDraft(latest.current.draft);
  };

  // Enter saves, Escape puts the text back, Tab saves and moves on. A select keeps its own keys.
  const onEditorKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || isComposing(event.nativeEvent)) return;
    if (event.key === "Escape") {
      if (selectOpen.current) return;
      event.preventDefault();
      event.stopPropagation();
      cancelEdit();
      return;
    }
    if (!textual) return;
    if (pending.current) {
      if (event.key === "Enter") event.preventDefault();
      return;
    }
    if (event.key === "Tab" && latest.current.controls) return;
    getEngine().inputKeydown(event.nativeEvent);
  };

  const onRootBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    onBlur?.(event);
    const now = latest.current;
    if (!now.editing || pending.current) return;
    const next = event.relatedTarget;
    if (next instanceof Node && rootRef.current?.contains(next)) return;
    if (!document.hasFocus()) return;
    if (now.kind === "select") {
      // A choice made saves itself. Leaving the list without one puts the text back.
      if (!selectOpen.current) {
        skipRestore.current = true;
        getEngine().cancel();
      }
      return;
    }
    if (!now.submitOnBlur) return;
    skipRestore.current = true;
    if (textual) getEngine().end("focus-out", event.nativeEvent);
    else if (attempt(now.draft, () => getEngine().cancel())) getEngine().cancel();
  };

  const onViewKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "F2" || event.key === "Enter") {
      if (!event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        begin();
      }
    }
  };

  const onViewFocus = () => {
    if (activationMode === "focus" && !skipFocusOpen.current) begin();
  };

  const room = controls
    ? "calc(var(--ok-inline-edit-button) * 2 + 0.75rem)"
    : activationMode === "button"
      ? "calc(var(--ok-inline-edit-button) + 0.5rem)"
      : editIcon
        ? "2rem"
        : undefined;
  const look = VIEW_SIZE[size];
  const empty = shownText.length === 0;
  const invalid = error !== null;
  const busy = saving;
  const status = busy ? "saving" : justSaved ? "saved" : "idle";
  const useMotion = animated;

  const display = renderValue ? renderValue(saved) : shownText;
  const view = (
    <Wrapper
      data-slot="inline-edit-text"
      className={cn("m-0 block min-w-0 p-0 col-start-1 row-start-1", editing && "invisible")}
    >
      {locked || activationMode === "button" ? (
        <span
          data-slot="inline-edit-view"
          data-readonly={readOnly ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            "ok-text relative flex w-full min-w-0 text-start text-foreground",
            look.box,
            multiline ? cn("items-start", look.area) : "items-center",
            room && FIELD_ROOM,
            variant === "bare" && "rounded-none px-0",
            disabled && "opacity-50",
          )}
        >
          <Display
            empty={empty}
            multiline={multiline}
            placeholder={placeholder}
            animated={useMotion && !reduced}
            token={shownText}
          >
            {display}
          </Display>
        </span>
      ) : (
        <button
          ref={viewRef}
          type="button"
          data-slot="inline-edit-view"
          aria-label={buttonName}
          onClick={activationMode === "click" ? onViewClick : undefined}
          onDoubleClick={activationMode === "dblclick" ? begin : undefined}
          onKeyDown={onViewKeyDown}
          onFocus={onViewFocus}
          className={cn(
            "group/view ok-text relative flex w-full min-w-0 cursor-text bg-transparent text-start text-foreground outline-transparent forced-colors:border",
            CONTROL_FOCUS,
            "transition-[background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
            look.box,
            multiline ? cn("items-start", look.area) : "items-center",
            VIEW_VARIANT[variant],
            room && FIELD_ROOM,
          )}
        >
          <Display
            empty={empty}
            multiline={multiline}
            placeholder={placeholder}
            animated={useMotion && !reduced}
            token={shownText}
          >
            {display}
          </Display>
          <Status status={status} icon={editIcon} multiline={multiline} />
        </button>
      )}
    </Wrapper>
  );

  const editButton =
    activationMode === "button" && !locked && !editing ? (
      <Button
        ref={viewRef}
        type="button"
        variant="ghost"
        size={BUTTON[size]}
        aria-label={buttonName}
        data-inline-edit="trigger"
        state={busy ? "loading" : undefined}
        onClick={begin}
        className={cn("absolute end-1", multiline ? "top-1" : "top-1/2 -translate-y-1/2")}
      >
        <Icon icon={EditIcon} />
      </Button>
    ) : null;

  const fieldClass = cn(
    FIELD_FIT,
    room && FIELD_ROOM,
    variant === "bare" && focusRing && "-mx-2.5",
  );
  const field = (() => {
    const shared = {
      "aria-label": name_ || undefined,
      "aria-invalid": invalid ? (true as const) : undefined,
      "aria-describedby": invalid ? errorId : undefined,
      "aria-busy": busy ? (true as const) : undefined,
      "aria-required": required ? (true as const) : undefined,
      size,
      variant,
      focusRing,
      focusLine,
      fullWidth: true,
      placeholder,
      readOnly: busy,
      defaultValue: saved,
      maxLength,
    };
    if (kind === "custom") {
      return renderEditor ? (
        <EditorSlot
          render={renderEditor}
          context={{
            value: draft,
            setValue: setDraft,
            commit: (next) => saveDraft(next ?? draft),
            cancel: cancelEdit,
            saving: busy,
            error,
            props: {
              ref: bindOther,
              "aria-label": name_,
              "aria-invalid": shared["aria-invalid"],
              "aria-describedby": shared["aria-describedby"],
              "aria-busy": shared["aria-busy"],
            },
            size,
            variant,
            focusRing,
            focusLine,
          }}
        />
      ) : null;
    }
    if (kind === "select") {
      return (
        <Select
          items={options as InlineEditOption[]}
          value={draft}
          open={listOpen}
          size={size}
          variant={variant}
          focusRing={focusRing}
          focusLine={focusLine}
          fullWidth
          invalid={invalid}
          disabled={busy}
          onOpenChange={(open) => {
            selectOpen.current = open;
            setListOpen(open);
          }}
          onValueChange={(next) => {
            if (next === null || next === undefined) return;
            const chosen = String(next);
            setDraft(chosen);
            saveDraft(chosen);
          }}
        >
          <SelectTrigger
            ref={bindOther as React.Ref<HTMLButtonElement>}
            aria-label={name_ || undefined}
            aria-invalid={shared["aria-invalid"]}
            aria-describedby={shared["aria-describedby"]}
            className={cn("[&]:w-full", room && FIELD_ROOM)}
          />
          <SelectContent>
            {options?.map((option) => (
              <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }
    if (kind === "textarea") {
      return (
        <Textarea
          ref={bindField}
          {...shared}
          {...(fieldProps as Partial<TextareaProps>)}
          className={cn(fieldClass, look.area, fieldProps?.className)}
        />
      );
    }
    return (
      <Input
        ref={bindField}
        {...shared}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        numerals={numerals}
        {...(fieldProps as Partial<InputProps>)}
        className={cn(fieldClass, TEXT_FIT, fieldProps?.className)}
      />
    );
  })();

  const content = (
    <div
      ref={rootRef}
      data-slot="inline-edit"
      data-editing={editing ? "" : undefined}
      data-saving={busy ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-variant={variant}
      data-size={size}
      data-activation={activationMode}
      data-readonly={readOnly ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      aria-disabled={disabled || undefined}
      {...rest}
      onBlur={onRootBlur}
      style={{
        ...(room ? ({ "--ok-inline-edit-room": room } as React.CSSProperties) : null),
        ...style,
      }}
      className={cn(
        "relative max-w-full min-w-0 text-foreground",
        ROOT_SIZE[size],
        look.room,
        fullWidth ? "block w-full" : "block w-fit min-w-[min(8rem,100%)]",
        className,
      )}
    >
      <div className="grid min-w-0">
        {view}
        {editButton}
        {editing ? (
          <EditorFrame animated={useMotion && !reduced} onKeyDown={onEditorKeyDown}>
            {field}
            {controls ? (
              <div
                data-slot="inline-edit-controls"
                // A press on a button must not take the focus off the field, or the field would
                // save before the click lands.
                onMouseDown={(event) => event.preventDefault()}
                className={cn(
                  "absolute end-1 flex items-center gap-1",
                  multiline ? "top-1" : "top-1/2 -translate-y-1/2",
                )}
              >
                <Button
                  type="button"
                  variant="ghost"
                  size={BUTTON[size]}
                  aria-label={messages.inlineEditSave}
                  state={busy ? "loading" : undefined}
                  onClick={saveFromControl}
                >
                  <Icon icon={CheckIcon} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size={BUTTON[size]}
                  aria-label={messages.inlineEditCancel}
                  disabled={busy}
                  onClick={cancelEdit}
                >
                  <Icon icon={CloseIcon} />
                </Button>
              </div>
            ) : null}
          </EditorFrame>
        ) : null}
      </div>
      <p
        id={errorId}
        data-slot="inline-edit-error"
        aria-live="polite"
        className="ok-text mt-(--ok-space-stack-xs) min-w-0 px-2.5 text-sm text-destructive empty:hidden"
      >
        {error}
      </p>
      {name ? (
        <input type="hidden" name={name} form={form} value={saved} disabled={disabled} />
      ) : null}
    </div>
  );

  return useMotion ? (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">{content}</MotionConfig>
    </LazyMotion>
  ) : (
    content
  );
}

// The text, or its placeholder. A new text fades in over the old one, after the first paint.
function Display({
  children,
  empty,
  multiline,
  placeholder,
  animated,
  token,
}: {
  children: React.ReactNode;
  empty: boolean;
  multiline: boolean;
  placeholder?: string;
  animated: boolean;
  token: string;
}) {
  const className = cn(
    "block min-w-0 flex-1",
    multiline ? "whitespace-pre-wrap break-words" : "truncate",
    empty && "text-muted-foreground",
  );
  const content = empty ? (placeholder ?? "") : children;
  if (!animated) {
    return (
      <span dir="auto" data-slot="inline-edit-value" className={className}>
        {content}
      </span>
    );
  }
  return (
    <AnimatePresence initial={false}>
      <m.span
        key={token}
        dir="auto"
        data-slot="inline-edit-value"
        className={className}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DURATION.hover, ease: EASE_OUT }}
      >
        {content}
      </m.span>
    </AnimatePresence>
  );
}

// What is at the end of the button: a pencil on hover and keyboard focus (always on a touch
// screen), a spinner while an optimistic save runs, and a check that draws once a save has landed.
function Status({
  status,
  icon,
  multiline,
}: {
  status: "idle" | "saving" | "saved";
  icon: boolean;
  multiline: boolean;
}) {
  if (status === "idle" && !icon) return null;
  const place = cn(
    "pointer-events-none absolute end-2 inline-flex size-4 items-center justify-center",
    multiline ? "top-2.5" : "top-1/2 -translate-y-1/2",
  );
  if (status === "saving") {
    return (
      <span
        aria-hidden="true"
        data-slot="inline-edit-status"
        className={cn(place, "text-muted-foreground")}
      >
        <Loader size="sm" aria-hidden />
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span
        aria-hidden="true"
        data-slot="inline-edit-status"
        className={cn(place, "ok-draw text-success")}
      >
        <Icon icon={CheckIcon} className="size-4 [--ok-draw-length:22]" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      data-slot="inline-edit-status"
      className={cn(
        place,
        "text-muted-foreground opacity-0 transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) group-hover/view:opacity-100 group-focus-visible/view:opacity-100 pointer-coarse:opacity-100",
      )}
    >
      <Icon icon={EditIcon} className="size-4" />
    </span>
  );
}

// A part of its own, so the editor you write is a component: it can use hooks.
function EditorSlot({
  render,
  context,
}: {
  render: (editor: InlineEditEditorContext) => React.ReactNode;
  context: InlineEditEditorContext;
}) {
  return render(context);
}

function EditorFrame({
  children,
  animated,
  onKeyDown,
}: {
  children: React.ReactNode;
  animated: boolean;
  onKeyDown: React.KeyboardEventHandler<HTMLDivElement>;
}) {
  // `w-0 min-w-full`: the field has a width of its own (an Input is about twenty characters wide), and
  // that must not widen the cell. The button sets it, and the field takes the box it is given.
  const className = "relative flex w-0 min-w-full col-start-1 row-start-1";
  if (!animated) {
    return (
      <div data-slot="inline-edit-editor" className={className} onKeyDown={onKeyDown}>
        {children}
      </div>
    );
  }
  return (
    <m.div
      data-slot="inline-edit-editor"
      className={className}
      onKeyDown={onKeyDown}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.press, ease: EASE_OUT }}
    >
      {children}
    </m.div>
  );
}

export { InlineEdit };
export type { InlineEditEditorContext, InlineEditOption, InlineEditProps };

// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { ScrollArea } from "@/components/okui/scroll-area";
import { useMessages } from "@/hooks/okui/use-messages";
import { BUTTON_SIZE, type ControlSize } from "@/lib/okui/control";
import { cn } from "@/lib/utils";

// Ready-made prompts as a row of buttons, for an empty chat or under an answer. Pressing one hands
// its text to you: the text on the button is the message, unless you give the button a shorter label.
// A row scrolls sideways with a fade at the edge that continues, or wraps onto lines. It sends
// nothing itself.
//
// Each suggestion is a Button on the control ladder: `soft` (a fill, the secondary Button) or `ghost`
// (the text alone, with a wash under the pointer), at the rung `size` says. There is no border and no
// shadow.

type SuggestionsVariant = "soft" | "ghost";

type SuggestionsContextValue = {
  onSelect?: (suggestion: string) => void;
  disabled?: boolean;
  variant: SuggestionsVariant;
  size: ControlSize;
};

const SuggestionsContext = React.createContext<SuggestionsContextValue>({
  variant: "soft",
  size: "sm",
});

type SuggestionsProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  /** Called with the text of the suggestion pressed. A `Suggestion` can have its own. */
  onSelect?: (suggestion: string) => void;
  /** Turns every suggestion off, such as while a reply is being written. */
  disabled?: boolean;
  /** `scroll` (default) is one row that scrolls sideways; `wrap` breaks onto as many lines as it needs. */
  layout?: "scroll" | "wrap";
  /** `soft` (default) is a filled button; `ghost` is the text alone, with a wash under the pointer. */
  variant?: SuggestionsVariant;
  /** The rung of the control ladder every suggestion is drawn at. Default `sm`. */
  size?: ControlSize;
  /** Names the group for a screen reader. Defaults to "Suggested prompts" in the page's language. */
  label?: string;
};

/**
 * A group of suggestions. Put `Suggestion` buttons in it. Give `onSelect` here to handle them all, or
 * on each. `layout="wrap"` suits an empty screen, where there is room; the default is one row that
 * scrolls, for the space above a prompt box.
 */
function Suggestions({
  onSelect,
  disabled,
  layout = "scroll",
  variant = "soft",
  size = "sm",
  label,
  className,
  children,
  ...props
}: SuggestionsProps) {
  const messages = useMessages();
  const value = React.useMemo(
    () => ({ onSelect, disabled, variant, size }),
    [onSelect, disabled, variant, size],
  );
  const group = (
    <div
      role="group"
      aria-label={label ?? messages.suggestions.label}
      data-slot="suggestions"
      data-layout={layout}
      className={cn(
        layout === "wrap"
          ? "flex flex-wrap gap-(--ok-space-stack-sm)"
          : "flex w-max min-w-full gap-(--ok-space-stack-sm)",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
  return (
    <SuggestionsContext.Provider value={value}>
      {layout === "wrap" ? (
        group
      ) : (
        <ScrollArea orientation="horizontal" className="w-full min-w-0">
          {group}
        </ScrollArea>
      )}
    </SuggestionsContext.Provider>
  );
}

type SuggestionProps = Omit<ButtonProps, "onSelect" | "children" | "variant" | "size"> & {
  /** The text it hands over when pressed. It is also what the button says, unless there are children. */
  suggestion: string;
  /** A shorter label for the button. The message is still `suggestion`. */
  children?: React.ReactNode;
  /** Called with `suggestion` when pressed. Used in place of the group's. */
  onSelect?: (suggestion: string) => void;
};

/** One ready-made prompt. It is a button: pressed, it calls `onSelect` with its text. */
function Suggestion({
  suggestion,
  children,
  onSelect,
  disabled,
  className,
  onClick,
  ...props
}: SuggestionProps) {
  const group = React.useContext(SuggestionsContext);
  const handler = onSelect ?? group.onSelect;
  return (
    <Button
      type="button"
      variant={group.variant === "soft" ? "secondary" : "ghost"}
      size={BUTTON_SIZE[group.size].text}
      agentConfirm={false}
      data-slot="suggestion"
      disabled={disabled ?? group.disabled}
      // A short label is only the name of the button: the prompt is what a screen reader should also
      // hear, as the description of it.
      title={children !== undefined && children !== suggestion ? suggestion : undefined}
      className={cn("shrink-0 font-normal whitespace-nowrap", className)}
      onClick={(event, details) => {
        onClick?.(event, details);
        if (!event.defaultPrevented) handler?.(suggestion);
      }}
      {...props}
    >
      {children ?? suggestion}
    </Button>
  );
}

export { Suggestion, Suggestions };
export type { SuggestionProps, SuggestionsProps, SuggestionsVariant };

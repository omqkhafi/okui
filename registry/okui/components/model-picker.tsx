// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/okui/popover";
import { Segmented } from "@/components/okui/segmented";
import { useMessages } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronsUpDownIcon } from "@/lib/okui/icons/chevrons-up-down";
import { cn } from "@/lib/utils";

// Which model a chat talks to, and how hard it thinks. A button with the model's name opens a panel
// with a search over the models, grouped by who makes them, each with what it can do as badges; an
// effort control sits under the list when the models have levels. It decides nothing and calls no
// model: you pass the list and keep the choice.

type ModelOption = {
  /** What `onValueChange` receives. Must be unique. */
  id: string;
  /** What the person reads. */
  name: string;
  /** Groups the models. The order the providers first appear in is the order of the groups. */
  provider: string;
  /** A line about it, such as what it is best at. */
  description?: string;
  /** What it can do, as short words: "Vision", "200K". Written as given. */
  badges?: readonly string[];
  disabled?: boolean;
};

type EffortOption = string | { value: string; label?: string };

type ModelPickerProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  models: readonly ModelOption[];
  /** The id of the chosen model. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string, model: ModelOption) => void;
  /** The effort levels. Without them the effort control is not drawn. */
  efforts?: readonly EffortOption[];
  effort?: string;
  defaultEffort?: string;
  onEffortChange?: (effort: string) => void;
  /** Turns the button off, such as while a reply is being written. */
  disabled?: boolean;
  /** Where the panel sits against the button: `start` (default) or `end`. */
  align?: "start" | "end";
};

function useControlled<T>(value: T | undefined, initial: T | undefined) {
  const [own, setOwn] = React.useState(initial);
  const controlled = value !== undefined;
  return [controlled ? value : own, setOwn, controlled] as const;
}

/**
 * The model picker: a button with the chosen model that opens a searchable list of models grouped
 * by provider, with their abilities as badges, and an effort control under it when `efforts` is
 * given. Choosing a model closes the panel.
 */
function ModelPicker({
  models,
  value,
  defaultValue,
  onValueChange,
  efforts,
  effort,
  defaultEffort,
  onEffortChange,
  disabled,
  align = "start",
  className,
  ...props
}: ModelPickerProps) {
  const messages = useMessages();
  const [open, setOpen] = React.useState(false);
  const [chosen, setChosen] = useControlled(value, defaultValue);
  const levels = (efforts ?? []).map((item) =>
    typeof item === "string"
      ? { value: item, label: undefined as string | undefined }
      : { value: item.value, label: item.label },
  );
  const [level, setLevel] = useControlled(effort, defaultEffort ?? levels[0]?.value);

  const current = models.find((model) => model.id === chosen);
  const groups: Array<{ provider: string; models: ModelOption[] }> = [];
  for (const model of models) {
    const group = groups.find((item) => item.provider === model.provider);
    if (group) group.models.push(model);
    else groups.push({ provider: model.provider, models: [model] });
  }
  const names = messages.modelPicker.efforts as Record<string, string>;

  function choose(id: string) {
    const model = models.find((item) => item.id === id);
    if (!model || model.disabled) return;
    setChosen(id);
    onValueChange?.(id, model);
    setOpen(false);
  }

  return (
    <div data-slot="model-picker" className={cn("inline-flex", className)} {...props}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              agentConfirm={false}
              disabled={disabled}
              aria-label={
                current ? messages.modelPicker.label(current.name) : messages.modelPicker.choose
              }
              className="max-w-64 gap-1.5 text-muted-foreground"
            />
          }
        >
          <span aria-hidden className="min-w-0 truncate" dir="auto">
            {current?.name ?? messages.modelPicker.choose}
          </span>
          <Icon icon={ChevronsUpDownIcon} aria-hidden className="size-3.5 shrink-0" />
        </PopoverTrigger>
        <PopoverContent className="w-80 gap-0 p-0" align={align}>
          <Command surface="bare" onAction={(action) => choose(String(action))}>
            <CommandInput
              aria-label={messages.modelPicker.search}
              placeholder={messages.modelPicker.search}
            />
            <CommandEmpty />
            <CommandList className="max-h-72">
              {groups.map((group) => (
                <CommandGroup key={group.provider}>
                  <CommandGroupLabel>{group.provider}</CommandGroupLabel>
                  {group.models.map((model) => (
                    <CommandItem
                      key={model.id}
                      value={model.id}
                      label={`${model.name} ${model.provider}`}
                      disabled={model.disabled}
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span dir="auto" className="truncate">
                          {model.name}
                          {model.id === chosen ? (
                            <span className="sr-only"> ({messages.modelPicker.selected})</span>
                          ) : null}
                        </span>
                        {model.description ? (
                          <span dir="auto" className="truncate text-xs text-muted-foreground">
                            {model.description}
                          </span>
                        ) : null}
                      </span>
                      {model.badges?.map((badge) => (
                        <Badge key={badge} variant="secondary" size="sm" className="shrink-0">
                          {badge}
                        </Badge>
                      ))}
                      {model.id === chosen ? (
                        <Icon icon={CheckIcon} aria-hidden className="size-4 shrink-0" />
                      ) : null}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
          {levels.length > 0 ? (
            <div className="flex items-center justify-between gap-3 bg-secondary/60 px-3 py-2">
              <span className="ok-text text-sm text-muted-foreground">
                {messages.modelPicker.effort}
              </span>
              <Segmented
                size="sm"
                aria-label={messages.modelPicker.effort}
                value={level}
                onValueChange={(next) => {
                  if (next === null) return;
                  setLevel(next);
                  onEffortChange?.(next);
                }}
                options={levels.map((item) => ({
                  value: item.value,
                  label: item.label ?? names[item.value] ?? item.value,
                }))}
              />
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export { ModelPicker };
export type { EffortOption, ModelOption, ModelPickerProps };

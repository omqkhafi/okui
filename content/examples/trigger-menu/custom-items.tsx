"use client";

import { UserGroupIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemHint,
  TriggerMenuItemIcon,
  TriggerMenuList,
  TriggerMenuSeparator,
} from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik", disabled: true },
];

// `spaces`, `pattern` and `maxLength` decide what a query may hold, `filter` how it narrows the
// items, and `insert` what replaces the trigger and the query. An item's own `onSelect` runs first
// and can insert something else with `details.insert()`.
const mention = {
  char: "@",
  spaces: 2,
  maxLength: 30,
  pattern: /[\p{L}\p{M}.'-]/u,
  filter: "startsWith" as const,
  insert: (item: { label: string }) => `@${item.label.split(" ")[0]} `,
};

export default function TriggerMenuCustomItemsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-custom">Message</Label>
      <TriggerMenu
        triggers={[mention]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput
          id="trigger-menu-custom"
          fullWidth
          placeholder="Type @ and a first name"
        />
        <TriggerMenuContent>
          <TriggerMenuList>
            <TriggerMenuGroup>
              <TriggerMenuGroupLabel>People</TriggerMenuGroupLabel>
              {people.map((person) => (
                <TriggerMenuItem
                  key={person.value}
                  value={person.value}
                  label={person.label}
                  disabled={person.disabled}
                >
                  {person.label}
                  <TriggerMenuItemHint>
                    {person.disabled ? "Deactivated" : `@${person.value}`}
                  </TriggerMenuItemHint>
                </TriggerMenuItem>
              ))}
            </TriggerMenuGroup>
            <TriggerMenuSeparator />
            <TriggerMenuItem
              value="here"
              label="here"
              keywords={["everyone", "channel"]}
              onSelect={(value, details) => details.insert("@here ")}
            >
              <TriggerMenuItemIcon>
                <Icon icon={UserGroupIcon} />
              </TriggerMenuItemIcon>
              Notify everyone here
            </TriggerMenuItem>
          </TriggerMenuList>
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  );
}

"use client";

import { Button } from "@/components/okui/button";
import * as React from "react";

import {
  Textarea,
  createMentionController,
  createMentionMenuController,
  type FieldTriggerOption,
} from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// A controller inserts a mention at the caret, reads the field and clears it; a menu controller
// opens a list from anywhere. The buttons keep the field's focus: a press on them must not take it.
export default function MentionInputControllerExample() {
  const [input] = React.useState(createMentionController);
  const [menu] = React.useState(createMentionMenuController);
  const keep = (event: React.MouseEvent) => event.preventDefault();
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={keep}
          onClick={() => menu.open({ trigger: "@" })}
        >
          Mention
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={keep}
          onClick={() =>
            input.insert({ type: "person", value: people[0]!.value, label: people[0]!.label })
          }
        >
          Add first person
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={keep}
          onClick={() => input.clear()}
        >
          Clear
        </Button>
      </div>
      <Textarea
        aria-label="Comment"
        controller={input}
        fullWidth
        menuController={menu}
        placeholder="Write a comment, @ to mention"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
      />
    </div>
  );
}

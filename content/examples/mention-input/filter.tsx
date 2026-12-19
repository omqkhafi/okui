"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ines", label: "Inès Moreau" },
  { value: "zoe", label: "Zoë Weber" },
  { value: "mateusz", label: "Mateusz Wójcik" },
  { value: "soren", label: "Søren Ågren" },
  { value: "chloe", label: "Chloé Dupont" },
];

// Typing narrows the way a Command does: case, accents, Arabic diacritics and tatweel are ignored,
// and every alef and hamza counts as one letter. A name written with its marks is found without
// them. `filter` on a trigger chooses `"contains"`, `"startsWith"` or a function of your own.
export default function MentionInputFilterExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="Message"
        fullWidth
        placeholder="Type @ines or @zoe"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            items: people,
          },
        ]}
      />
    </div>
  );
}

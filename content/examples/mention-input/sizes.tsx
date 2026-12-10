"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";

const people: MentionOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// `size` gives the field its height and the rows of the list their own, with the text, from `xs`
// to `2xl`. One line is the height of an Input of the same size.
export default function MentionInputSizesExample() {
  const triggers = [{ char: "@", type: "person", avatars: true, items: people }];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <MentionInput
          key={size}
          aria-label={size}
          fullWidth
          multiline={false}
          placeholder={size}
          size={size}
          triggers={triggers}
        />
      ))}
    </div>
  );
}

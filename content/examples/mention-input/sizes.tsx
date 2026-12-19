"use client";

import { Input, type FieldTriggerOption } from "@/components/okui/input";

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// `size` gives the field its height and the rows of the list their own, with the text, from `xs`
// to `2xl`. One line is the height of an Input of the same size.
export default function MentionInputSizesExample() {
  const triggers = [
    { char: "@", insert: "token" as const, type: "person", avatars: true, items: people },
  ];
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <Input
          key={size}
          aria-label={size}
          fullWidth
          placeholder={size}
          size={size}
          triggers={triggers}
        />
      ))}
    </div>
  );
}

"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// `maxMentions` caps the mentions in the text. At the limit every suggestion is disabled and says
// so, a paste that would go past it is refused, and a screen reader is told why. A person is also
// listed once: a chosen one stays in the list, disabled, until it is removed.
export default function MentionInputLimitExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Textarea
        aria-label="Message"
        aria-describedby="mention-limit-help"
        fullWidth
        maxMentions={2}
        placeholder="Mention up to two people"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
        onMentionsChange={outcome} // @outcome
      />
      <p id="mention-limit-help" className="text-xs text-muted-foreground">
        Up to two people can be mentioned.
      </p>
    </div>
  );
}

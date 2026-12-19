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

const channels: FieldTriggerOption[] = [
  { value: "launch", label: "launch", description: "Release planning" },
  { value: "design", label: "design", description: "Design reviews" },
  { value: "support", label: "support", description: "Customer questions" },
  { value: "engineering", label: "engineering", description: "Build and ship" },
];

// Each trigger is a character, a `type` and its suggestions. The type is what a mention remembers,
// so people and channels are told apart in the value. `tone` colors the mention in the text.
export default function MentionInputTriggersExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="Message"
        fullWidth
        placeholder="@ for people, # for channels"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            tone: "info",
            avatars: true,
            description: "person",
            items: people,
          },
          {
            char: "#",
            insert: "token",
            type: "channel",
            tone: "success",
            description: "channel",
            items: channels,
          },
        ]}
        onMentionsChange={outcome} // @outcome
      />
    </div>
  );
}

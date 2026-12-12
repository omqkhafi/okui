"use client";

import { MentionInput, type MentionOption } from "@/components/okui/mention-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: MentionOption[] = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
  { value: "noor", label: "Noor Haddad", description: "Product" },
  { value: "omar", label: "Omar Said", description: "Support" },
  { value: "ines", label: "Inès Moreau", description: "Research" },
];

// A loader is called once typing pauses, with the query and a signal. A newer query aborts the
// older one, so a request that is no longer wanted can be cancelled. The list is `aria-busy` and
// fades while it loads, and a screen reader hears the count when it lands.
function findPeople(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<MentionOption[]>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        resolve(
          people.filter((person) => person.label.toLowerCase().includes(query.toLowerCase())),
        ),
      600,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export default function MentionInputAsyncExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <MentionInput
        aria-label="Comment"
        fullWidth
        placeholder="Type @ to search the team"
        triggers={[{ char: "@", type: "person", avatars: true, items: findPeople }]}
        onMentionAdd={outcome} // @outcome
      />
    </div>
  );
}

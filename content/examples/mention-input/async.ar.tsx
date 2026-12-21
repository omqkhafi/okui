"use client";

import { Textarea, type FieldTriggerOption } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// A loader is called once typing pauses, with the query and a signal. A newer query aborts the
// older one, so a request that is no longer wanted can be cancelled. The list is `aria-busy` and
// fades while it loads, and a screen reader hears the count when it lands.
function findPeople(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<FieldTriggerOption[]>((resolve, reject) => {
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
      <Textarea
        aria-label="تعليق"
        fullWidth
        placeholder="اكتب @ للبحث في الفريق"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: findPeople,
          },
        ]}
        onMentionAdd={outcome} // @outcome
      />
    </div>
  );
}

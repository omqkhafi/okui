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

// `maxMentions` caps the mentions in the text. At the limit every suggestion is disabled and says
// so, a paste that would go past it is refused, and a screen reader is told why. A person is also
// listed once: a chosen one stays in the list, disabled, until it is removed.
export default function MentionInputLimitExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Textarea
        aria-label="رسالة"
        aria-describedby="mention-limit-help"
        fullWidth
        maxMentions={2}
        placeholder="أشِر إلى شخصين كحد أقصى"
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
        يمكن ذكر شخصين كحد أقصى.
      </p>
    </div>
  );
}

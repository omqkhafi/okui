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

const channels: FieldTriggerOption[] = [
  { value: "launch", label: "الإطلاق", description: "تخطيط الإصدار" },
  { value: "design", label: "التصميم", description: "مراجعات التصميم" },
  { value: "support", label: "الدعم", description: "أسئلة العملاء" },
  { value: "engineering", label: "الهندسة", description: "البناء والإطلاق" },
];

// Each trigger is a character, a `type` and its suggestions. The type is what a mention remembers,
// so people and channels are told apart in the value. `tone` colors the mention in the text.
export default function MentionInputTriggersExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        aria-label="رسالة"
        fullWidth
        placeholder="@ للأشخاص، # للقنوات"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            tone: "info",
            avatars: true,
            description: "شخص",
            items: people,
          },
          {
            char: "#",
            insert: "token",
            type: "channel",
            tone: "success",
            description: "قناة",
            items: channels,
          },
        ]}
        onMentionsChange={outcome} // @outcome
      />
    </div>
  );
}

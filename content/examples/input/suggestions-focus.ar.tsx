import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const cities = [
  "الرياض",
  "جدة",
  "مكة المكرمة",
  "المدينة المنورة",
  "الدمام",
  "الخبر",
  "الطائف",
  "تبوك",
  "أبها",
  "بريدة",
];

export default function InputSuggestionsFocusExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="المدينة"
        placeholder="اختر أو اكتب مدينة"
        suggestions={cities}
        suggestionsOnFocus
        maxSuggestions={5}
      />
    </div>
  );
}

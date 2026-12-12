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

export default function InputSuggestionsPredictExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="المدينة"
        placeholder="اكتب مدينة ثم اضغط Tab"
        suggestions={cities}
        predict
      />
    </div>
  );
}

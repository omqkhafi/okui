import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const cities = [
  "Riyadh",
  "Jeddah",
  "Mecca",
  "Medina",
  "Dammam",
  "Khobar",
  "Taif",
  "Tabuk",
  "Abha",
  "Buraidah",
];

export default function InputSuggestionsFocusExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="City"
        placeholder="Choose or type a city"
        suggestions={cities}
        suggestionsOnFocus
        maxSuggestions={5}
      />
    </div>
  );
}

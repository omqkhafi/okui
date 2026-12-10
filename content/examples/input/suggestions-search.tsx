import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const recent = [
  "riyadh weather",
  "riyadh metro",
  "red sea flights",
  "riyadh season",
  "rental cars",
];

export default function InputSuggestionsSearchExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        type="search"
        fullWidth
        aria-label="Search"
        placeholder="Search"
        suggestions={recent}
      />
    </div>
  );
}

import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const recent = ["طقس الرياض", "مترو الرياض", "رحلات البحر الأحمر", "موسم الرياض", "تأجير سيارات"];

export default function InputSuggestionsSearchExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <SearchInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="بحث"
        placeholder="بحث"
        suggestions={recent}
      />
    </div>
  );
}

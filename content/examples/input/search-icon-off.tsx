import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchIconOffExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <SearchInput
        onValueChange={outcome} // @outcome
        fullWidth
        icon={false}
        aria-label="Search"
        placeholder="Search the docs"
      />
    </div>
  );
}

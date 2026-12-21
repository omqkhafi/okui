import { InputGroup } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupClearExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <SearchInput
          onValueChange={outcome} // @outcome
          aria-label="Search people"
          clearable
          defaultValue="Omar"
        />
      </InputGroup>
    </div>
  );
}

import { InputClear, InputGroup, InputGroupInput } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupClearExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput
          onValueChange={outcome} // @outcome
          aria-label="Search people"
          type="search"
          defaultValue="Omar"
        />
        <InputClear />
      </InputGroup>
    </div>
  );
}

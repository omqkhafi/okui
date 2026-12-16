import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupBareRingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth variant="bare" focusRing>
        <InputGroupInput
          onValueChange={outcome} // @outcome
          aria-label="Website"
          placeholder="example"
        />
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

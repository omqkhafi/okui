import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupInvalidExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput
          onValueChange={outcome} // @outcome
          aria-label="الموقع الإلكتروني"
          aria-invalid="true"
          defaultValue="exa mple"
        />
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

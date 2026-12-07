import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";

export default function InputGroupInvalidExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup>
        <InputGroupInput aria-label="Website" aria-invalid="true" defaultValue="exa mple" />
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";

export default function InputGroupSuffixExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup>
        <InputGroupInput aria-label="Domain" placeholder="example" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.dev</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

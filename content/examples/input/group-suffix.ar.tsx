import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";

export default function InputGroupSuffixExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput aria-label="النطاق" placeholder="example" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.dev</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

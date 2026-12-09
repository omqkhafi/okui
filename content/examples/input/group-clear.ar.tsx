import { InputClear, InputGroup, InputGroupInput } from "@/components/okui/input";

export default function InputGroupClearExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput aria-label="بحث عن أشخاص" type="search" defaultValue="عمر" />
        <InputClear />
      </InputGroup>
    </div>
  );
}

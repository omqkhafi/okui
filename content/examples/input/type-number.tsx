import { Input } from "@/components/okui/input";

export default function InputTypeNumberExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="number" aria-label="Quantity" placeholder="1" />
    </div>
  );
}

import { Input } from "@/components/okui/input";

export default function InputTypeTimeExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="time" aria-label="الوقت" />
    </div>
  );
}

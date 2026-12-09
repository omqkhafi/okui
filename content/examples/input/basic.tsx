import { Input } from "@/components/okui/input";

export default function InputBasicExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth aria-label="Name" placeholder="Name" />
    </div>
  );
}

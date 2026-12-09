import { Input } from "@/components/okui/input";

export default function InputDisabledExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth aria-label="Name" disabled defaultValue="Locked" />
    </div>
  );
}

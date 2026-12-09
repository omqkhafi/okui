import { Input } from "@/components/okui/input";

export default function InputInvalidExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth aria-label="Email" type="email" aria-invalid="true" defaultValue="name@" />
    </div>
  );
}

import { Input } from "@/components/okui/input";

export default function InputValidExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        aria-label="Email"
        type="email"
        data-valid=""
        defaultValue="name@example.com"
      />
    </div>
  );
}

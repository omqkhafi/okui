import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAlwaysLeftAutoExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-80 flex-col gap-2">
      <Input
        onValueChange={(value) => outcome(value, "Email")} // @outcome
        type="email"
        aria-label="Email"
        placeholder="name@example.com"
      />
      <Input
        onValueChange={(value) => outcome(value, "Phone")} // @outcome
        type="tel"
        aria-label="Phone"
        placeholder="+966 5X XXX XXXX"
      />
      <Input
        onValueChange={(value) => outcome(value, "Website")} // @outcome
        type="url"
        aria-label="Website"
        placeholder="https://example.com"
      />
    </div>
  );
}

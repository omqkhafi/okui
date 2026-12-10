import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAlwaysLeftAutoExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-80 flex-col gap-2">
      <Input
        onValueChange={(value) => outcome(value, "البريد الإلكتروني")} // @outcome
        type="email"
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
      />
      <Input
        onValueChange={(value) => outcome(value, "الهاتف")} // @outcome
        type="tel"
        aria-label="الهاتف"
        placeholder="+966 5X XXX XXXX"
      />
      <Input
        onValueChange={(value) => outcome(value, "الموقع")} // @outcome
        type="url"
        aria-label="الموقع"
        placeholder="https://example.com"
      />
    </div>
  );
}

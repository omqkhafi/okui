import { Input } from "@/components/okui/input";

export default function InputEmailDomainsExcludeExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        type="email"
        fullWidth
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
        excludeDomains={["hotmail.com", "yahoo.com"]}
      />
    </div>
  );
}

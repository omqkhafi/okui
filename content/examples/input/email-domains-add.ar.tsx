import { Input } from "@/components/okui/input";

export default function InputEmailDomainsAddExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        type="email"
        fullWidth
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
        addDomains={["company.com"]}
      />
    </div>
  );
}

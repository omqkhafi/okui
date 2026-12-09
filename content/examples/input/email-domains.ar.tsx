import { Input } from "@/components/okui/input";

export default function InputEmailDomainsExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        type="email"
        fullWidth
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
        domains={["company.com", "company.com.sa", "company.org"]}
      />
    </div>
  );
}

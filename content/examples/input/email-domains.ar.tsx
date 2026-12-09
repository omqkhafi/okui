import { InputEmail } from "@/components/okui/input";

export default function InputEmailDomainsExample() {
  return (
    <div className="w-full max-w-xs">
      <InputEmail
        fullWidth
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
        domains={["company.com", "company.co.uk", "company.org"]}
      />
    </div>
  );
}

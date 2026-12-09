import { Input } from "@/components/okui/input";

export default function InputEmailSuffixExample() {
  return (
    <Input
      type="email"
      suffix="@sac.com.sa"
      name="email"
      aria-label="البريد الإلكتروني"
      placeholder="name"
    />
  );
}

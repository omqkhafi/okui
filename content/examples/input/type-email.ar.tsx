import { InputEmail } from "@/components/okui/input";

export default function InputTypeEmailExample() {
  return (
    <div className="w-full max-w-xs">
      <InputEmail fullWidth aria-label="البريد الإلكتروني" placeholder="name@example.com" />
    </div>
  );
}

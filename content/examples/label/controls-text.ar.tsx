import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { NumberInput } from "@/components/okui/number-input";
import { PasswordInput } from "@/components/okui/password-input";
import { PhoneInput } from "@/components/okui/phone-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The same label works with every kind of text field: the field takes the id, the label points to it.
// Each field keeps its own behavior, such as the keyboard a phone shows or the toggle of a password.
export default function LabelControlsTextExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="grid w-full max-w-lg gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor="text-name">الاسم</Label>
        <Input
          onValueChange={(value) => outcome(value, "input")} // @outcome
          fullWidth
          id="text-name"
          autoComplete="name"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="text-email">البريد الإلكتروني</Label>
        <Input
          onValueChange={(value) => outcome(value, "input 2")} // @outcome
          fullWidth
          id="text-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="text-password">كلمة المرور</Label>
        <PasswordInput
          onValueChange={(value) => outcome(value, "passwordInput")} // @outcome
          fullWidth
          id="text-password"
          autoComplete="new-password"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="text-phone">رقم الجوال</Label>
        <PhoneInput
          onValueChange={(value) => outcome(value, "phoneInput")} // @outcome
          fullWidth
          id="text-phone"
          defaultCountry="SA"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="text-quantity">الكمية</Label>
        <NumberInput
          onValueChange={(value) => outcome(value, "numberInput")} // @outcome
          fullWidth
          id="text-quantity"
          defaultValue={2}
          min={1}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="text-site">الموقع</Label>
        <Input
          onValueChange={(value) => outcome(value, "input 3")} // @outcome
          fullWidth
          id="text-site"
          type="url"
          placeholder="example.com"
        />
      </div>
    </div>
  );
}

import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordRulesOwnExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        rules={["length", { label: "بلا فراغات", test: (password) => !/\s/.test(password) }]}
      />
    </div>
  );
}

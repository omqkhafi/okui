import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextScriptManyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      characters="letters"
      script={["arabic", "latin"]}
      symbols=" "
      aria-label="Name"
      placeholder="Arabic and English letters"
    />
  );
}

import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextScriptExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      characters="letters"
      script="arabic"
      symbols=" "
      aria-label="Name"
      placeholder="Arabic letters only"
    />
  );
}

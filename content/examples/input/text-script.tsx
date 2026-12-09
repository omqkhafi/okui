import { Input } from "@/components/okui/input";

export default function InputTextScriptExample() {
  return (
    <Input
      characters="letters"
      script="arabic"
      symbols=" "
      aria-label="Name"
      placeholder="Arabic letters only"
    />
  );
}

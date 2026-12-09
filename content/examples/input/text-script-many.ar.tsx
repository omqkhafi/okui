import { Input } from "@/components/okui/input";

export default function InputTextScriptManyExample() {
  return (
    <Input
      characters="letters"
      script={["arabic", "latin"]}
      symbols=" "
      aria-label="الاسم"
      placeholder="حروف عربية وإنجليزية"
    />
  );
}

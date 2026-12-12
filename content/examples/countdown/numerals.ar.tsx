import { Countdown } from "@/components/okui/countdown";

// Western digits are the default in both languages; `numerals` writes any other system.
export default function CountdownNumeralsExample() {
  return (
    <div className="flex w-full flex-col items-start gap-6">
      <Countdown format="clock" numerals="latin" duration={7_384} label="أرقام غربية" />
      <Countdown format="clock" numerals="arabic" duration={7_384} label="أرقام هندية" />
      <Countdown format="text" numerals="arabic" duration={7_384} label="كلمات بأرقام هندية" />
    </div>
  );
}

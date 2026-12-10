import { Countdown } from "@/components/okui/countdown";

// Western digits are the default in both languages; `numerals` writes any other system.
export default function CountdownNumeralsExample() {
  return (
    <div className="flex w-full flex-col items-start gap-6">
      <Countdown format="clock" numerals="latin" duration={7_384} label="Western digits" />
      <Countdown format="clock" numerals="arabic" duration={7_384} label="Arabic-Indic digits" />
      <Countdown
        format="text"
        numerals="arabic"
        duration={7_384}
        label="Words in Arabic-Indic digits"
      />
    </div>
  );
}

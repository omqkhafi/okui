import { Countdown } from "@/components/okui/countdown";

// Under ten seconds the look changes, and a screen reader hears the time left once at ten.
export default function CountdownUrgentExample() {
  return (
    <Countdown
      format="clock"
      size="lg"
      duration={14}
      units={["minutes", "seconds"]}
      urgentBelow={10}
      label="ينتهي العرض بعد"
    />
  );
}

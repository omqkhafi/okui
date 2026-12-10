import { Countdown } from "@/components/okui/countdown";

// The largest unit takes the time above it, so with no days the hours can pass 24.
export default function CountdownUnitsExample() {
  return (
    <div className="flex w-full flex-col items-start gap-6">
      <Countdown duration={200_000} units={["days", "hours"]} size="sm" label="Days and hours" />
      <Countdown
        duration={200_000}
        units={["hours", "minutes"]}
        size="sm"
        label="Hours and minutes"
      />
      <Countdown duration={3_784} hideLeadingZeros size="sm" label="Leading zeros hidden" />
    </div>
  );
}

import { Countdown } from "@/components/okui/countdown";

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "success",
  "warning",
  "destructive",
  "info",
] as const;

// The clock line and the boxes take the same names as a Badge.
export default function CountdownVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((variant) => (
        <Countdown
          key={variant}
          variant={variant}
          format="clock"
          size="sm"
          duration={3_784}
          units={["hours", "minutes", "seconds"]}
          label="Time remaining"
        />
      ))}
    </div>
  );
}

import { Countdown } from "@/components/okui/countdown";

const SIZES = ["sm", "default", "lg", "xl"] as const;

export default function CountdownSizesExample() {
  return (
    <div className="flex w-full flex-col items-start gap-6">
      {SIZES.map((size) => (
        <Countdown key={size} size={size} duration={93_784} label="Time remaining" />
      ))}
    </div>
  );
}

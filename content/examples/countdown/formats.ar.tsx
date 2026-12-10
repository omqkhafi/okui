import { Countdown } from "@/components/okui/countdown";

// One time, three ways to write it.
export default function CountdownFormatsExample() {
  return (
    <div className="flex w-full flex-col items-start gap-6">
      <Countdown duration={93_784} label="أرقام في صناديق" />
      <Countdown
        duration={93_784}
        format="clock"
        units={["hours", "minutes", "seconds"]}
        label="سطر ساعة"
      />
      <Countdown
        duration={93_784}
        format="text"
        units={["days", "hours", "minutes"]}
        label="كلمات"
      />
    </div>
  );
}

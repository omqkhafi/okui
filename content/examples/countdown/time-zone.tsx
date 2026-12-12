import { Countdown } from "@/components/okui/countdown";

// Text with no offset is a wall time in `timeZone`, so it is the same moment for everyone.
export default function CountdownTimeZoneExample() {
  return (
    <Countdown
      to="2030-06-01T09:00:00"
      timeZone="Asia/Riyadh"
      format="text"
      units={["days", "hours", "minutes"]}
      label="Registration closes in"
    />
  );
}

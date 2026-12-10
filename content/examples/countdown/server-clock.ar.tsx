"use client";

import * as React from "react";

import { Countdown } from "@/components/okui/countdown";
import { serverClock } from "@/lib/okui/countdown";

// The device may be wrong. Give `serverClock` the time the server said it was, and count by that.
// Here the device runs 45 seconds ahead, and the count is still a minute.
export default function CountdownServerClockExample() {
  const [clock] = React.useState(() => serverClock(Date.now() - 45_000));
  const [to] = React.useState(() => clock() + 60_000);
  return <Countdown to={to} now={clock} units={["minutes", "seconds"]} label="يبدأ الإصدار بعد" />;
}

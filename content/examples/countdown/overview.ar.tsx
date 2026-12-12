import { Countdown } from "@/components/okui/countdown";

// A moment with an offset, so every visitor counts to the same instant, wherever they are.
export default function CountdownOverviewExample() {
  return <Countdown to="2030-01-01T00:00:00+03:00" label="تبدأ السنة الجديدة بعد" />;
}

import { Countdown } from "@/components/okui/countdown";

export default function CountdownAnimationExample() {
  return (
    <div className="flex w-full flex-col items-start gap-6">
      <Countdown
        animation="slide"
        size="lg"
        duration={600}
        units={["minutes", "seconds"]}
        label="انزلاق"
      />
      <Countdown
        animation="flip"
        size="lg"
        duration={600}
        units={["minutes", "seconds"]}
        label="قلب"
      />
      <Countdown
        animation={false}
        size="lg"
        duration={600}
        units={["minutes", "seconds"]}
        label="بلا حركة"
      />
    </div>
  );
}

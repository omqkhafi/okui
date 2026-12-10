import { Countdown } from "@/components/okui/countdown";

export default function CountdownAnimationExample() {
  return (
    <div className="flex w-full flex-col items-start gap-6">
      <Countdown
        animation="slide"
        size="lg"
        duration={600}
        units={["minutes", "seconds"]}
        label="Slide"
      />
      <Countdown
        animation="flip"
        size="lg"
        duration={600}
        units={["minutes", "seconds"]}
        label="Flip"
      />
      <Countdown
        animation={false}
        size="lg"
        duration={600}
        units={["minutes", "seconds"]}
        label="No motion"
      />
    </div>
  );
}

import { Slider } from "@/components/okui/slider";

const visits = Array.from({ length: 90 }, (_, index) =>
  Math.round(1200 + 260 * Math.sin(index / 7) + 120 * Math.sin(index / 2.3) + index * 9),
);
const low = Math.min(...visits);
const span = Math.max(...visits) - low;
const path = visits
  .map((value, index) => {
    const x = (index / (visits.length - 1)) * 100;
    const y = 92 - ((value - low) / span) * 84;
    return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
  })
  .join(" ");

// `background` is drawn on the strip behind the selection, as a chart's brush draws its series. It is
// for the eyes only. The svg is mirrored in a right to left page, since the strip starts at the end side.
const series = (
  <svg
    aria-hidden="true"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    className="size-full rtl:-scale-x-100"
  >
    <path
      d={path}
      fill="none"
      strokeWidth={2}
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      className="stroke-primary"
    />
  </svg>
);

export default function SliderStripBackgroundExample() {
  return (
    <div className="w-full max-w-xl">
      <Slider
        variant="strip"
        aria-label="Range of days"
        min={0}
        max={89}
        defaultValue={[20, 59]}
        background={series}
      />
    </div>
  );
}

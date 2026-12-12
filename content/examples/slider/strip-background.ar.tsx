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

// الخلفية (background) تُرسم على الشريط خلف المحدَّد، كما ترسم فرشاة الرسم البياني سلسلتها. هي للعين
// فقط. يُعكس الرسم في الصفحة من اليمين إلى اليسار لأن الشريط يبدأ من جهة البداية.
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
        aria-label="نطاق الأيام"
        min={0}
        max={89}
        defaultValue={[20, 59]}
        background={series}
      />
    </div>
  );
}

import { Slider } from "@/components/okui/slider";

// الشريط نطاق: مقبضان باسمي «بداية المدى» و«نهاية المدى»، أو بحسب thumbLabels. الصيغة (format)
// تحوّل كل قيمة إلى ما يُعرض ويُنطق، هنا يوم.
const day = new Intl.DateTimeFormat("ar", { month: "short", day: "numeric", timeZone: "UTC" });

export default function SliderRangeStripExample() {
  return (
    <div className="w-full max-w-xl">
      <Slider
        variant="strip"
        aria-label="نطاق الأيام"
        min={0}
        max={89}
        defaultValue={[20, 59]}
        format={(index) => day.format(new Date(Date.UTC(2026, 0, 1 + index)))}
        showValue
      />
    </div>
  );
}

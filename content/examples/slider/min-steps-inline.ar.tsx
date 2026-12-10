import { Slider } from "@/components/okui/slider";

const time = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

// يتوقف المقبض عند جاره: هنا 16 خطوة من 15 دقيقة بينهما.
export default function SliderMinStepsInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="ساعات العمل"
        aria-label="ساعات العمل"
        defaultValue={[540, 1020]}
        min={0}
        max={1440}
        step={15}
        minStepsBetweenThumbs={16}
        showValue
        format={time}
        thumbLabels={["يفتح", "يغلق"]}
      />
    </div>
  );
}

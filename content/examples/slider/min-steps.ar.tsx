import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

const time = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

// minStepsBetweenThumbs keeps neighbouring thumbs that many steps apart: here 16 steps of 15 minutes.
export default function SliderMinStepsExample() {
  return (
    <div className="w-80 max-w-full">
      <Field>
        <FieldLabel>ساعات العمل</FieldLabel>
        <Slider
          defaultValue={[540, 1020]}
          min={0}
          max={1440}
          step={15}
          minStepsBetweenThumbs={16}
          showValue
          format={time}
          thumbLabels={["الافتتاح", "الإغلاق"]}
        />
      </Field>
    </div>
  );
}

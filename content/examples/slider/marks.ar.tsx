import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// marks={true} draws a tick for every step. Give values to mark some of them, and a label to write
// one under its tick.
export default function SliderMarksExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-8">
      <Field>
        <FieldLabel>السنة</FieldLabel>
        <Slider
          defaultValue={2010}
          min={1990}
          max={2030}
          step={5}
          marks
          showValue
          format={{ useGrouping: false }}
        />
      </Field>
      <Field>
        <FieldLabel>الجودة</FieldLabel>
        <Slider
          defaultValue={50}
          step={25}
          marks={[
            { value: 0, label: "منخفضة" },
            { value: 50, label: "متوسطة" },
            { value: 100, label: "عالية" },
          ]}
        />
      </Field>
    </div>
  );
}

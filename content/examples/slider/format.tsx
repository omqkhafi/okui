import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// format takes Intl.NumberFormat options or a function of the value. It sets what the value shows
// and what a screen reader hears, while the value stays a plain number.
export default function SliderFormatExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Field>
        <FieldLabel>Budget</FieldLabel>
        <Slider
          defaultValue={40}
          showValue
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        />
      </Field>
      <Field>
        <FieldLabel>Weight</FieldLabel>
        <Slider
          defaultValue={20}
          max={50}
          step={0.5}
          showValue
          format={{ style: "unit", unit: "kilogram" }}
        />
      </Field>
      <Field>
        <FieldLabel>Duration</FieldLabel>
        <Slider
          defaultValue={90}
          max={600}
          step={15}
          showValue
          format={(seconds) =>
            `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
          }
        />
      </Field>
    </div>
  );
}

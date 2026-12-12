import { Meter } from "@/components/okui/meter";

// format takes Intl.NumberFormat options or a function of the value. It sets what the value shows
// and what a screen reader hears. A percent style reports the place between min and max; any other
// style reports the value itself.
export default function MeterFormatExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      <Meter
        value={120}
        max={250}
        format={{ style: "unit", unit: "gigabyte" }}
        label="التخزين"
        showValue
      />
      <Meter
        value={1840}
        max={2500}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        label="الميزانية"
        showValue
      />
      <Meter
        value={18}
        max={25}
        format={(seats) => `${seats} من 25 مقعدًا`}
        label="المقاعد"
        showValue
      />
    </div>
  );
}

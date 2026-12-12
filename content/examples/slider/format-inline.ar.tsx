import { Slider } from "@/components/okui/slider";

// تنسيق واحد يصل إلى القيمة والفقاعة وما يسمعه قارئ الشاشة.
export default function SliderFormatInlineExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="inline"
        label="الميزانية"
        aria-label="الميزانية"
        defaultValue={40}
        showValue
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </div>
  );
}

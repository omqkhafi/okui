import { Slider } from "@/components/okui/slider";

// مسار عمودي: الأسفل هو الحد الأدنى وArrowUp يزيد القيمة.
export default function SliderVerticalSteppedExample() {
  return (
    <div className="flex items-start gap-8">
      <Slider variant="stepped" orientation="vertical" defaultValue={25} aria-label="منخفض" />
      <Slider variant="stepped" orientation="vertical" defaultValue={50} aria-label="متوسط" />
      <Slider variant="stepped" orientation="vertical" defaultValue={75} aria-label="مرتفع" />
    </div>
  );
}

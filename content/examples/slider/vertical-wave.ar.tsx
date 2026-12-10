import { Slider } from "@/components/okui/slider";

// مسار عمودي: الأسفل هو الحد الأدنى وArrowUp يزيد القيمة.
export default function SliderVerticalWaveExample() {
  return (
    <div className="flex items-start gap-8">
      <Slider variant="wave" orientation="vertical" defaultValue={25} aria-label="منخفض" />
      <Slider variant="wave" orientation="vertical" defaultValue={50} aria-label="متوسط" />
      <Slider variant="wave" orientation="vertical" defaultValue={75} aria-label="مرتفع" />
    </div>
  );
}

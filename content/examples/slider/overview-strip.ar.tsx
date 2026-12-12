import { Slider } from "@/components/okui/slider";

// شكل الشريط: شريط عالٍ يُرسم فيه النطاق بتهشير مائل بين مقبضين، كفرشاة الرسم البياني.
// اسحب مقبضًا لتغيير الحجم، أو المحدَّد لتحريكه، أو خارجه لاختيار نطاق جديد.
export default function SliderOverviewStripExample() {
  return (
    <div className="w-full max-w-xl">
      <Slider variant="strip" aria-label="نطاق الأيام" defaultValue={[25, 75]} />
    </div>
  );
}

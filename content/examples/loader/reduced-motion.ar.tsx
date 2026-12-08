import { Loader } from "@/components/okui/loader";

// عند تفعيل «تقليل الحركة» في نظامك: يدور المؤشر الدائري بسرعة الزر البطيئة (٢٫٤ ثانية للدورة)،
// وتتوقف النقاط والأعمدة عن الحركة وتنبض بالشفافية، بالترتيب نفسه.
export default function LoaderReducedMotionExample() {
  return (
    <div className="flex items-center gap-8">
      <Loader />
      <Loader variant="dots" />
      <Loader variant="bars" />
    </div>
  );
}

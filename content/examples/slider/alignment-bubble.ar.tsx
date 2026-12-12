import { Slider } from "@/components/okui/slider";

// thumbAlignment="center": عند الحد الأدنى يتدلى نصف المقبض خارج المسار.
export default function SliderAlignmentBubbleExample() {
  return (
    <div className="w-80 max-w-full">
      <Slider variant="bubble" aria-label="المستوى" defaultValue={0} thumbAlignment="center" />
    </div>
  );
}

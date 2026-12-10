import { Slider } from "@/components/okui/slider";

// المعطّل يخفت ولا يُركَّز ولا يتحرك؛ وللقراءة فقط يبقى قابلًا للتركيز ويحتفظ بقيمته.
export default function SliderStatesBubbleExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Slider variant="bubble" label="معطّل" aria-label="معطّل" defaultValue={50} disabled />
      <Slider
        variant="bubble"
        label="للقراءة فقط"
        aria-label="للقراءة فقط"
        defaultValue={50}
        readOnly
      />
    </div>
  );
}

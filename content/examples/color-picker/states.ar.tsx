import { ColorPicker } from "@/components/okui/color-picker";

// لا يُركَّز المعطّل ولا يتغير ولا يرسل شيئًا. أما readOnly فيُبقي الأجزاء قابلة للتركيز والقيمة مُرسَلة، بينما لا يغيّر السحب والمفاتيح والكتابة اللون.
export default function ColorPickerStatesExample() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ColorPicker label="معطّل" defaultValue="#0ea5e9" disabled size="sm" eyeDropper={false} />
      <ColorPicker
        label="للقراءة فقط"
        defaultValue="#22c55e"
        readOnly
        size="sm"
        eyeDropper={false}
      />
    </div>
  );
}

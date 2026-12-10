import { ColorPicker } from "@/components/okui/color-picker";

// الألوان الجاهزة محطة واحدة في Tab وتنقل بينها الأسهم. ويُعلَّم اللون المطابق للقيمة أيًّا كانت صيغة كل منهما.
export default function ColorPickerSwatchesExample() {
  return (
    <ColorPicker
      label="لون التسمية"
      defaultValue="#22c55e"
      swatches={[
        "#ef4444",
        "#f97316",
        "#eab308",
        "#22c55e",
        "#0ea5e9",
        "#6366f1",
        "#a855f7",
        "#ec4899",
      ]}
    />
  );
}

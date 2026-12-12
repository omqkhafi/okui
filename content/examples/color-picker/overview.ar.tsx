import { ColorPicker } from "@/components/okui/color-picker";

// اسحب على المساحة أو على شريط الصبغة، أو اكتب أي لون CSS واضغط Enter، أو اختر لونًا جاهزًا.
export default function ColorPickerOverviewExample() {
  return (
    <ColorPicker
      label="لون الهوية"
      defaultValue="#0ea5e9"
      swatches={["#ef4444", "#f97316", "#eab308", "#22c55e", "#0ea5e9", "#6366f1", "#a855f7"]}
    />
  );
}

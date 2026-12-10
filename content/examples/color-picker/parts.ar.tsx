import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
} from "@/components/okui/color-picker";

// مع الأبناء يصير المنتقي الجذر فقط، وتوضع الأجزاء حيث تشاء. هنا اللون والحقل في سطر واحد، وشريط الصبغة بجانب مساحة طويلة.
export default function ColorPickerPartsExample() {
  return (
    <ColorPicker label="الخلفية" defaultValue="#22c55e" className="w-72">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <ColorPickerSwatch />
          <ColorPickerInput />
          <ColorPickerEyeDropper />
        </div>
        <div className="flex gap-3">
          <ColorPickerArea className="flex-1" />
          <ColorPickerSlider channel="hue" orientation="vertical" />
        </div>
      </div>
    </ColorPicker>
  );
}

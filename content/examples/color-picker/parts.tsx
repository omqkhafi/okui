import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
} from "@/components/okui/color-picker";

// With children the picker is only the root, and the parts go where you put them. Here the swatch
// and the field sit on one line and the hue slider runs beside a tall area.
export default function ColorPickerPartsExample() {
  return (
    <ColorPicker label="Background" defaultValue="#22c55e" className="w-72">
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

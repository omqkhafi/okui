import { ColorPicker } from "@/components/okui/color-picker";

// size is a control size: the swatch that opens the picker is as tall as an Input of that size, and
// the panel it opens is one of three widths.
export default function ColorPickerSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ColorPicker
          key={size}
          popover
          size={size}
          label={size}
          defaultValue="#a855f7"
          eyeDropper={false}
        />
      ))}
    </div>
  );
}

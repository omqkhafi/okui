import { ColorPicker } from "@/components/okui/color-picker";

// A number field per channel of the space, in the units people read it in: 0 to 255 for red. Enter or leaving the field sets it.
export default function ColorPickerChannelsExample() {
  return (
    <ColorPicker space="srgb" label="Color" defaultValue="#f97316" channels eyeDropper={false} />
  );
}

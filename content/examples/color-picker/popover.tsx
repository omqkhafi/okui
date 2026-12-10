import { ColorPicker } from "@/components/okui/color-picker";

// A popover picker is a swatch with the name and the value beside it. It grows into the picker, and the color in the swatch is the one being edited.
export default function ColorPickerPopoverExample() {
  return (
    <ColorPicker popover label="Accent" defaultValue="#2f6bff" alpha saveable contrast="#ffffff" />
  );
}

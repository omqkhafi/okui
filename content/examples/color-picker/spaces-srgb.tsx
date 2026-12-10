import { ColorPicker } from "@/components/okui/color-picker";

// RGB edits red across and green up, with blue on the slider, and writes rgb().
export default function ColorPickerSpacesSrgbExample() {
  return <ColorPicker space="srgb" label="Label color" defaultValue="rgb(14 165 233)" channels />;
}

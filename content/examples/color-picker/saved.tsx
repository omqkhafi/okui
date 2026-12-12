import { ColorPicker } from "@/components/okui/color-picker";

// The plus button saves the color. It turns into a cross for a color that is already saved, and Delete on a saved color removes it. Past maxSaved the oldest goes.
export default function ColorPickerSavedExample() {
  return (
    <ColorPicker
      label="Theme color"
      defaultValue="#6366f1"
      saveable
      defaultSavedColors={["#17171a", "#3a8dff", "#22c55e"]}
      maxSaved={7}
    />
  );
}

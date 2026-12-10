import { ColorPicker } from "@/components/okui/color-picker";

// يحرّر RGB الأحمر عبر المساحة والأخضر إلى أعلى، والأزرق على الشريط، ويكتب rgb().
export default function ColorPickerSpacesSrgbExample() {
  return <ColorPicker space="srgb" label="لون التسمية" defaultValue="rgb(14 165 233)" channels />;
}

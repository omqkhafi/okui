import { ColorPicker } from "@/components/okui/color-picker";

// HSV هو الافتراضي: التشبّع عبر المساحة والسطوع إلى أعلى، وتُكتب القيمة بصيغة hex.
export default function ColorPickerSpacesHsvExample() {
  return <ColorPicker space="hsv" label="لون الهوية" defaultValue="#0ea5e9" channels />;
}

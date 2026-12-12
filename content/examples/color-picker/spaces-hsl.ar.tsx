import { ColorPicker } from "@/components/okui/color-picker";

// يكتب HSL القيمة بصيغة hsl()، والتشبّع عبر المساحة والإضاءة إلى أعلى.
export default function ColorPickerSpacesHslExample() {
  return <ColorPicker space="hsl" label="لون الخلفية" defaultValue="hsl(220 60% 50%)" channels />;
}

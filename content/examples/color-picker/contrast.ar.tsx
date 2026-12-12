import { ColorPicker } from "@/components/okui/color-picker";

// contrast هي الخلفية التي سيوضع عليها اللون. تعطي القراءة نسبة WCAG 2 والتقدير الذي تنالُه، وتتبع السحب.
export default function ColorPickerContrastExample() {
  return <ColorPicker label="لون النص" defaultValue="#2f6bff" contrast="#ffffff" />;
}

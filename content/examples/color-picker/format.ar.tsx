import { ColorPicker } from "@/components/okui/color-picker";

// يضيف formatSwitch زرًّا يتنقل بين hex وRGB وHSL وOKLCH، وتُكتب القيمة بالصيغة التي يعرضها.
export default function ColorPickerFormatExample() {
  return <ColorPicker label="اللون الرئيسي" defaultValue="#2f6bff" formatSwitch />;
}

import { ColorPicker } from "@/components/okui/color-picker";

// يضيف alpha شريط تعتيم على رقعة شطرنج وحقلًا رقميًا له، فتحتفظ القيمة بشفافيتها.
export default function ColorPickerAlphaExample() {
  return <ColorPicker label="الطبقة" defaultValue="#0ea5e9a6" alpha channels />;
}

import { ColorPicker } from "@/components/okui/color-picker";

// زر الزائد يحفظ اللون، ويصير علامة إغلاق لما هو محفوظ، ويحذف Delete اللون المحفوظ. وعند تجاوز maxSaved يخرج الأقدم.
export default function ColorPickerSavedExample() {
  return (
    <ColorPicker
      label="لون السمة"
      defaultValue="#6366f1"
      saveable
      defaultSavedColors={["#17171a", "#3a8dff", "#22c55e"]}
      maxSaved={7}
    />
  );
}

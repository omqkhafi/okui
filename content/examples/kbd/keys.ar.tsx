import { Kbd } from "@/components/okui/kbd";

const KEYS = [
  ["mod", "كوماند في أبل وكنترول في غيرها"],
  ["ctrl+alt+delete", "أسماء المفاتيح بأي حالة أحرف"],
  ["shift+tab", "المفاتيح المساعدة والخاصة"],
  ["up", "الأسهم"],
  ["space", "المسافة"],
  ["backspace", "المسح للخلف"],
  ["pageup", "الصفحة السابقة"],
  ["f5", "مفاتيح الوظائف"],
  ["mod+/", "أي حرف واحد"],
] as const;

export default function KbdKeysExample() {
  return (
    <div className="grid w-md max-w-full grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
      {KEYS.map(([keys, note]) => (
        <div key={keys} className="contents">
          <Kbd keys={keys} />
          <span className="text-muted-foreground">
            <code dir="ltr">{keys}</code>، {note}
          </span>
        </div>
      ))}
    </div>
  );
}

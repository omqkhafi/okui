import { Kbd } from "@/components/okui/kbd";

export default function KbdBasicExample() {
  return (
    <div className="flex w-72 max-w-full flex-col gap-3 text-sm">
      <div className="flex items-center justify-between gap-6">
        <span>إغلاق</span>
        <Kbd>Esc</Kbd>
      </div>
      <div className="flex items-center justify-between gap-6">
        <span>بحث</span>
        <Kbd keys="mod+k" />
      </div>
      <div className="flex items-center justify-between gap-6">
        <span>لوحة الأوامر</span>
        <Kbd keys="mod+shift+p" />
      </div>
      <div className="flex items-center justify-between gap-6">
        <span>إرسال</span>
        <Kbd keys="mod+enter" />
      </div>
    </div>
  );
}

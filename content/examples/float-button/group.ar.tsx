import { FloatGroup } from "@/components/okui/float";
import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { ScrollArea } from "@/components/okui/scroll-area";
import { AddIcon } from "@/lib/okui/icons/add";
import { EditIcon } from "@/lib/okui/icons/edit";
import { ShareIcon } from "@/lib/okui/icons/share";

const NOTES = [
  "قائمة السفر",
  "ملاحظات الاجتماع",
  "كتب للقراءة",
  "قائمة المشتريات",
  "خطة التمرين",
  "أفكار المشروع",
  "سهرة أفلام",
];

export default function ButtonFloatGroupExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ScrollArea label="الملاحظات المشتركة" className="h-full">
        <ul className="flex flex-col gap-2 p-4 pb-20 text-sm">
          {NOTES.map((note) => (
            <li key={note} className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
              {note}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <FloatGroup anchor="container" aria-label="إجراءات الملاحظة">
        <FloatButton aria-label="إضافة">
          <Icon icon={AddIcon} />
        </FloatButton>
        <FloatButton size="icon-lg" variant="secondary" aria-label="تعديل">
          <Icon icon={EditIcon} />
        </FloatButton>
        <FloatButton size="icon-lg" variant="secondary" aria-label="مشاركة">
          <Icon icon={ShareIcon} />
        </FloatButton>
      </FloatGroup>
    </div>
  );
}

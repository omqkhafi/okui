import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

// Inside a list the line sits in its own <li>, hidden from assistive technology: it is only a
// line, and the list should count its items, not its lines.
export default function SeparatorMenuExample() {
  return (
    <ul
      aria-label="الحساب"
      className="flex w-56 flex-col rounded-xl border border-border p-1 text-sm"
    >
      <li>
        <Button variant="ghost" className="w-full justify-start">
          الملف الشخصي
        </Button>
      </li>
      <li>
        <Button variant="ghost" className="w-full justify-start">
          الإعدادات
        </Button>
      </li>
      <li aria-hidden="true">
        <Separator className="my-1" />
      </li>
      <li>
        <Button variant="ghost" className="w-full justify-start">
          المساعدة
        </Button>
      </li>
      <li aria-hidden="true">
        <Separator className="my-1" />
      </li>
      <li>
        <Button variant="ghost" className="w-full justify-start">
          تسجيل الخروج
        </Button>
      </li>
    </ul>
  );
}

import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const notes = [
  "يصعد الدرج من أي حافة، ويستقر على نقاط توقف، ويتبع إصبعك بنابض كأنه ورقة من النظام.",
  "تقبل نقاط التوقف كسورًا من الشاشة أو بكسلات أو rem أو نسبًا مئوية أو حجم المحتوى نفسه.",
  "سحب القائمة يمرّرها حتى تبلغ أعلاها، ثم تحرّك الإيماءة نفسها الدرج.",
  "ينتقل المقبض بين نقاط التوقف بالضغط وبمفاتيح الأسهم وHome وEnd.",
  "دون نقطة توقف تختارها، تبقى الصفحة خلفه قابلة للاستخدام وغير معتمة.",
  "الأدراج المفتوحة من داخل بعضها تتراكم، ويتراجع الذي تحتها.",
  "تدفع لوحة المفاتيح الدرج إلى الأعلى، ويظهر الحقل المركَّز عليه داخله.",
  "مع تقليل الحركة تظهر الأدراج وتختفي تدريجيًا بدل الانزلاق.",
];

// The body is the part that scrolls, between a header and a footer that stay. A drag down scrolls
// it first; once it is at the top the same gesture moves the sheet.
export default function DrawerScrollExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>ملاحظات الإصدار</DrawerTrigger>
      <DrawerContent initialFocus="content" className="h-[28rem]">
        <DrawerHeader>
          <DrawerTitle>ملاحظات الإصدار</DrawerTitle>
          <DrawerDescription>كل جديد الدرج.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-3">
          {[...notes, ...notes].map((note, index) => (
            <p key={index} className="m-0 text-sm text-muted-foreground">
              {note}
            </p>
          ))}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>فهمت</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

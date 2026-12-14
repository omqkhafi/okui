import { Button } from "@/components/okui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

const terms = [
  "تحكم هذه الشروط استخدامك للخدمة. بإنشاء حساب فإنك توافق عليها وعلى سياسة الخصوصية التي تشرح كيف نتعامل مع بياناتك.",
  "أنت مسؤول عن المحتوى الذي ترفعه وعن حماية كلمة مرورك. أخبرنا فورًا إذا ظننت أن أحدًا غيرك استخدم حسابك.",
  "قد نغيّر الخدمة وهذه الشروط مع نمو المنتج. وحين يؤثر التغيير فيك نراسلك قبل سريانه بثلاثين يومًا على الأقل.",
  "يمكنك التوقف عن استخدام الخدمة في أي وقت. نحتفظ ببياناتك ثلاثين يومًا بعد إغلاق حسابك لتتمكن من تصديرها، ثم نحذفها.",
  "تُقدَّم الخدمة كما هي. وبالقدر الذي يسمح به القانون لا نتحمل مسؤولية الأضرار غير المباشرة ولا الأرباح الفائتة ولا البيانات المفقودة.",
  "إن كانت لديك أسئلة عن هذه الشروط فراسلنا. نقرأ كل رسالة ونرد خلال يومَي عمل.",
];

// The panel is at most as tall as the screen. A DialogBody between the header and the footer scrolls when the content does not fit, so the title and the buttons stay in view. `initialFocus="content"` starts reading at the top.
export default function DialogScrollExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>شروط الخدمة</DialogTrigger>
      <DialogContent initialFocus="content">
        <DialogHeader>
          <DialogTitle>شروط الخدمة</DialogTitle>
          <DialogDescription>يُرجى القراءة قبل المتابعة.</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-3 text-sm">
          {terms.map((term) => (
            <p key={term}>{term}</p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>رفض</DialogClose>
          <DialogClose render={<Button />} value="accepted">
            موافقة
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

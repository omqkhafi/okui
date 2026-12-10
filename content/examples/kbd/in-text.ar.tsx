import { Kbd } from "@/components/okui/kbd";

export default function KbdInTextExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-3 text-sm leading-7">
      <p>
        اضغط <Kbd keys="mod+k" size="sm" /> للبحث، أو <Kbd size="sm">Esc</Kbd> لإغلاق اللوحة. استعمل{" "}
        <Kbd keys="up" size="sm" /> و<Kbd keys="down" size="sm" /> للتنقل.
      </p>
      <p className="text-lg leading-8">
        المفتاح يتبع حجم النص: <Kbd keys="mod+k" size="inherit" /> داخل فقرة أكبر.
      </p>
    </div>
  );
}

// Wide tracking and uppercase suit Latin headings and break Arabic, where letters join. ok-text takes
// them off for Arabic text and gives it the Arabic line height. Latin text keeps them.
export default function FoundationTextArabicExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <p lang="ar" dir="rtl" className="tracking-widest uppercase">
        الكتابة العربية تحتاج إلى مسافات وارتفاع سطر خاصَّين
      </p>
      <p lang="ar" dir="rtl" className="ok-text tracking-widest uppercase">
        الكتابة العربية تحتاج إلى مسافات وارتفاع سطر خاصَّين
      </p>
      <p lang="en" dir="ltr" className="ok-text text-sm tracking-widest uppercase">
        Latin text keeps its tracking
      </p>
    </div>
  );
}

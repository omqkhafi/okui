import { Button } from "@/components/okui/button";

export default function ButtonUseSizesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="xs">تصفية</Button>
      <Button size="sm">رد</Button>
      <Button>حفظ</Button>
      <Button size="lg">متابعة</Button>
      <Button size="xl">إنشاء حساب</Button>
      <Button size="2xl">ابدأ الآن</Button>
    </div>
  );
}

import { Button } from "@/components/okui/button";

const SIZES = [
  { size: "xs", label: "تصفية" },
  { size: "sm", label: "رد" },
  { size: "default", label: "حفظ" },
  { size: "lg", label: "متابعة" },
  { size: "xl", label: "إنشاء حساب" },
  { size: "2xl", label: "ابدأ الآن" },
] as const;

export default function ButtonUseSizesExample() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      {SIZES.map(({ size, label }) => (
        <figure key={size} className="flex flex-col items-center gap-2">
          <Button size={size}>{label}</Button>
          <figcaption>
            <code dir="ltr" className="text-xs text-muted-foreground">
              {size}
            </code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

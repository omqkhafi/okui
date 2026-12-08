import { Loader } from "@/components/okui/loader";

// تتبع الأعمدة أنماط الشكل: حبّات مستديرة افتراضيًا، ومربعة مع "sharp". أما النقاط فمستديرة دائمًا.
export default function LoaderShapeSharpExample() {
  return (
    <div data-ok-shape="sharp" className="flex items-center gap-6">
      <Loader variant="bars" size="xl" />
      <Loader variant="dots" size="xl" />
    </div>
  );
}

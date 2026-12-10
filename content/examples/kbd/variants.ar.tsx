import { Kbd } from "@/components/okui/kbd";

export default function KbdVariantsExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">بحافة</span>
        <Kbd variant="outline" keys="mod+shift+k" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">هادئ</span>
        <Kbd variant="soft" keys="mod+shift+k" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">معبّأ</span>
        <Kbd variant="solid" keys="mod+shift+k" />
      </div>
      <div className="flex flex-wrap items-center gap-6 text-primary">
        <span className="w-24 text-muted-foreground">يرث اللون</span>
        <Kbd variant="inherit" keys="mod+shift+k" />
      </div>
    </div>
  );
}

import { Kbd } from "@/components/okui/kbd";

export default function KbdVariantsExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">outline</span>
        <Kbd variant="outline" keys="mod+shift+k" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">soft</span>
        <Kbd variant="soft" keys="mod+shift+k" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">solid</span>
        <Kbd variant="solid" keys="mod+shift+k" />
      </div>
      <div className="flex flex-wrap items-center gap-6 text-primary">
        <span className="w-24 text-muted-foreground">inherit</span>
        <Kbd variant="inherit" keys="mod+shift+k" />
      </div>
    </div>
  );
}

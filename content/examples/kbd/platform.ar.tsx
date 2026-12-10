import { Kbd } from "@/components/okui/kbd";

export default function KbdPlatformExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">تلقائي، جهاز القارئ</span>
        <Kbd keys="mod+alt+shift+enter" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">ماك</span>
        <Kbd platform="mac" keys="mod+alt+shift+enter" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">ويندوز</span>
        <Kbd platform="pc" keys="mod+alt+shift+enter" />
      </div>
    </div>
  );
}

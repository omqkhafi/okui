import { Kbd } from "@/components/okui/kbd";

export default function KbdPlatformExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">auto, the reader's</span>
        <Kbd keys="mod+alt+shift+enter" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">mac</span>
        <Kbd platform="mac" keys="mod+alt+shift+enter" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">pc</span>
        <Kbd platform="pc" keys="mod+alt+shift+enter" />
      </div>
    </div>
  );
}

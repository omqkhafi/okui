import { Kbd } from "@/components/okui/kbd";

export default function KbdSizesExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">sm, 18 px</span>
        <Kbd size="sm" keys="mod+k" />
        <Kbd size="sm">Esc</Kbd>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">md, 22 px</span>
        <Kbd size="md" keys="mod+k" />
        <Kbd size="md">Esc</Kbd>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">lg, 28 px</span>
        <Kbd size="lg" keys="mod+k" />
        <Kbd size="lg">Esc</Kbd>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-24 text-muted-foreground">inherit</span>
        <span className="text-xs">
          <Kbd size="inherit" keys="mod+k" />
        </span>
        <span className="text-base">
          <Kbd size="inherit" keys="mod+k" />
        </span>
        <span className="text-2xl">
          <Kbd size="inherit" keys="mod+k" />
        </span>
      </div>
    </div>
  );
}

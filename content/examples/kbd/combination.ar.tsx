import { Kbd, KbdGroup } from "@/components/okui/kbd";

export default function KbdCombinationExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">بلا فاصل</span>
        <Kbd keys="ctrl+alt+delete" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">بعلامة زائد</span>
        <Kbd keys="ctrl+alt+delete" separator="plus" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">تسلسل</span>
        <Kbd keys="g then i" />
        <Kbd keys="mod+k then mod+c" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <span className="w-32 text-muted-foreground">مفاتيحك أنت</span>
        <KbdGroup separator="plus" variant="soft">
          <Kbd>Shift</Kbd>
          <Kbd>Click</Kbd>
        </KbdGroup>
      </div>
    </div>
  );
}

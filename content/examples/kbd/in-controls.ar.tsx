import { Button } from "@/components/okui/button";
import { Kbd } from "@/components/okui/kbd";

export default function KbdInControlsExample() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button aria-keyshortcuts="Control+S Meta+S">
          حفظ
          <Kbd keys="mod+s" variant="inherit" size="sm" decorative />
        </Button>
        <Button variant="secondary">
          بحث
          <Kbd keys="mod+k" variant="soft" size="sm" decorative />
        </Button>
        <Button variant="secondary">
          إرسال
          <Kbd keys="mod+enter" variant="inherit" size="sm" decorative />
        </Button>
      </div>
      <ul className="flex w-64 max-w-full flex-col rounded-lg border border-border p-1 text-sm">
        {[
          ["نسخ", "mod+c"],
          ["لصق", "mod+v"],
          ["تكرار", "mod+d"],
          ["حذف", "mod+backspace"],
        ].map(([label, keys]) => (
          <li
            key={label}
            className="flex items-center justify-between gap-6 rounded-md px-2 py-1.5"
          >
            <span>{label}</span>
            <Kbd
              keys={keys!}
              variant="inherit"
              size="sm"
              decorative
              className="text-muted-foreground"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

import { Kbd } from "@/components/okui/kbd";

const KEYS = [
  ["mod", "Command on Apple, Control elsewhere"],
  ["ctrl+alt+delete", "Names of keys, in any case"],
  ["shift+tab", "Modifiers and special keys"],
  ["up", "Arrows"],
  ["space", "Space"],
  ["backspace", "Backspace"],
  ["pageup", "Page up"],
  ["f5", "Function keys"],
  ["mod+/", "Any single character"],
] as const;

export default function KbdKeysExample() {
  return (
    <div className="grid w-md max-w-full grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
      {KEYS.map(([keys, note]) => (
        <div key={keys} className="contents">
          <Kbd keys={keys} />
          <span className="text-muted-foreground">
            <code>{keys}</code>, {note}
          </span>
        </div>
      ))}
    </div>
  );
}

import { Kbd } from "@/components/okui/kbd";

export default function KbdBasicExample() {
  return (
    <div className="flex w-72 max-w-full flex-col gap-3 text-sm">
      <div className="flex items-center justify-between gap-6">
        <span>Close</span>
        <Kbd>Esc</Kbd>
      </div>
      <div className="flex items-center justify-between gap-6">
        <span>Search</span>
        <Kbd keys="mod+k" />
      </div>
      <div className="flex items-center justify-between gap-6">
        <span>Command palette</span>
        <Kbd keys="mod+shift+p" />
      </div>
      <div className="flex items-center justify-between gap-6">
        <span>Send</span>
        <Kbd keys="mod+enter" />
      </div>
    </div>
  );
}

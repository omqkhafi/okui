import { Kbd } from "@/components/okui/kbd";

export default function KbdInTextExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-3 text-sm leading-7">
      <p>
        Press <Kbd keys="mod+k" size="sm" /> to search, or <Kbd size="sm">Esc</Kbd> to close the
        panel. Use <Kbd keys="up" size="sm" /> and <Kbd keys="down" size="sm" /> to move.
      </p>
      <p className="text-lg leading-8">
        The cap follows the size of the text: <Kbd keys="mod+k" size="inherit" /> inside a larger
        paragraph.
      </p>
    </div>
  );
}

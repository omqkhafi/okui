import { Kbd } from "@/components/okui/kbd";

export default function KbdAccessibilityExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-3 text-sm leading-7">
      <p>
        Read as the keys: <Kbd keys="mod+shift+p" size="sm" /> says Command Shift P on a Mac and
        Control Shift P on a PC.
      </p>
      <p>
        Read as a name of your own: <Kbd keys="mod+k" size="sm" label="Open the search" />.
      </p>
      <p>
        Not read, because the button already says it:{" "}
        <button
          type="button"
          className="rounded-md border border-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))] px-2 py-0.5"
          aria-keyshortcuts="Control+S"
        >
          Save <Kbd keys="ctrl+s" size="sm" variant="inherit" decorative />
        </button>
      </p>
    </div>
  );
}

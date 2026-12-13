import { Kbd } from "@/components/okui/kbd";

export default function KbdAccessibilityExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-3 text-sm leading-7">
      <p>
        تُقرأ كمفاتيح: <Kbd keys="mod+shift+p" size="sm" /> يقرؤها القارئ «كوماند شفت P» في ماك و
        «كنترول شفت P» في غيره.
      </p>
      <p>
        تُقرأ باسم تضعه أنت: <Kbd keys="mod+k" size="sm" label="افتح البحث" />.
      </p>
      <p>
        لا تُقرأ لأن الزر يقولها أصلًا:{" "}
        <button
          type="button"
          className="rounded-md border border-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))] px-2 py-0.5"
          aria-keyshortcuts="Control+S"
        >
          حفظ <Kbd keys="ctrl+s" size="sm" variant="inherit" decorative />
        </button>
      </p>
    </div>
  );
}

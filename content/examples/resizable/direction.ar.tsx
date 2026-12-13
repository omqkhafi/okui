import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// The direction comes from the page, or from the nearest `dir`. The first panel is at the start of
// the line: on the near side of an English page and the far side of an Arabic one. The arrow keys
// follow the direction, so the arrow that points toward the first panel makes it larger.
export default function ResizableDirectionExample() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      {(["ltr", "rtl"] as const).map((dir) => (
        <div
          key={dir}
          dir={dir}
          className="h-28 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border"
        >
          <Resizable>
            <ResizablePanel defaultSize={35} minSize={20}>
              <Pane
                title="الجانب"
                hint={dir === "ltr" ? "من اليسار إلى اليمين" : "من اليمين إلى اليسار"}
              />
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="تغيير حجم الشريط الجانبي" />
            <ResizablePanel minSize={30}>
              <Pane title="الرئيسي" />
            </ResizablePanel>
          </Resizable>
        </div>
      ))}
    </div>
  );
}

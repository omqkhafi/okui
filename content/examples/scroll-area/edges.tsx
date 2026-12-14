import { ScrollArea } from "@/components/okui/scroll-area";

const notes = [
  { version: "v1.12.0", text: "Scroll areas follow streamed content and stop when you scroll up." },
  { version: "v1.11.2", text: "Focus returns to the right trigger when a nested dialog closes." },
  { version: "v1.11.1", text: "Date pickers keep the selected month when the locale changes." },
  { version: "v1.11.0", text: "Menus open on Arrow Down and skip disabled items while typing." },
  { version: "v1.10.3", text: "Toasts pause their timers while the window is in the background." },
  { version: "v1.10.2", text: "Sliders snap to the nearest step when dragged past either end." },
  { version: "v1.10.1", text: "Tooltips wait for a short delay before moving to a new trigger." },
  { version: "v1.10.0", text: "Comboboxes can load their options while you type." },
];

const modes = ["fade", "shadow", "none"] as const;

// `edges` marks the sides the content continues past. `fade`, the default, turns the content transparent toward
// the edge and `shadow` lays a soft shade over it. Both grow in as the view leaves the edge and are
// gone at the end of the content.
export default function ScrollAreaEdgesExample() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
      {modes.map((mode) => (
        <div key={mode} className="flex flex-col gap-2">
          <code className="text-xs text-muted-foreground">edges="{mode}"</code>
          <ScrollArea edges={mode} label={mode} surface className="h-56">
            <div className="flex flex-col gap-4 p-4">
              {notes.map((note) => (
                <article key={note.version}>
                  <h4 className="text-sm font-medium">{note.version}</h4>
                  <p className="text-sm text-muted-foreground">{note.text}</p>
                </article>
              ))}
            </div>
          </ScrollArea>
        </div>
      ))}
    </div>
  );
}

import { ScrollArea } from "@/components/okui/scroll-area";

const notes = [
  { version: "v1.12.0", text: "تتبع مناطق التمرير المحتوى المتدفق وتتوقف حين تمرّر للأعلى." },
  { version: "v1.11.2", text: "يعود التركيز إلى الزر الصحيح عند إغلاق حوار متداخل." },
  { version: "v1.11.1", text: "تحتفظ منتقيات التاريخ بالشهر المختار عند تغيّر اللغة." },
  { version: "v1.11.0", text: "تُفتح القوائم بسهم الأسفل وتتخطى العناصر المعطّلة أثناء الكتابة." },
  { version: "v1.10.3", text: "توقف التنبيهات مؤقتاتها حين تكون النافذة في الخلفية." },
  { version: "v1.10.2", text: "تلتصق المنزلقات بأقرب خطوة عند سحبها خارج أي طرف." },
  { version: "v1.10.1", text: "تنتظر تلميحات الأدوات مهلة قصيرة قبل الانتقال إلى زر جديد." },
  { version: "v1.10.0", text: "يمكن لصناديق الاختيار تحميل خياراتها أثناء الكتابة." },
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
          <code className="text-xs text-muted-foreground" dir="ltr">
            edges="{mode}"
          </code>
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

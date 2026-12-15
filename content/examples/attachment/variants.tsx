import { Attachment, Attachments } from "@/components/okui/attachment";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const PICTURE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#94a3b8"/><stop offset="1" stop-color="#334155"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="56" cy="24" r="9" fill="#e2e8f0"/><path d="M0 80 28 40l20 24 12-12 20 28z" fill="#0f172a" opacity=".6"/></svg>',
)}`;

const FILES = [
  { name: "report-2026.pdf", type: "application/pdf", size: 2400000 },
  { name: "photo.png", type: "image/png", size: 1250000, src: PICTURE },
  { name: "notes.md", type: "text/markdown", size: 3200 },
];

// `inline`, `list` and `grid` show the same file. Set `variant` on `Attachments`, or on one `Attachment`.
export default function AttachmentVariantsExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Three sizes</CardTitle>
        <CardDescription>
          A chip for a Prompt Input, a row for a list, a tile for pictures.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {(["inline", "list", "grid"] as const).map((variant) => (
          <div key={variant} className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              <code dir="ltr">{variant}</code>
            </p>
            <Attachments variant={variant} label={variant}>
              {FILES.map((file) => (
                <Attachment key={file.name} {...file} onRemove={() => {}} />
              ))}
            </Attachments>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { FolderOpenIcon } from "@/lib/okui/icons/folder-open";

// An empty state on a quiet card: one sentence that says what is missing and one action to fix it.
export default function CardContextEmptyExample() {
  return (
    <Card variant="muted" className="w-full max-w-md">
      <CardContent className="flex flex-col items-center gap-4 py-(--ok-card-spacing) text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-background text-muted-foreground">
          <Icon icon={FolderOpenIcon} className="size-6" />
        </span>
        <div className="flex flex-col gap-1">
          <CardTitle as="h3">لا مشاريع بعد</CardTitle>
          <CardDescription>
            تجمع المشاريع ملفاتك ومهامك وفريقك في مكان واحد. أنشئ أول مشروع لتبدأ.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button>إنشاء مشروع</Button>
          <Button variant="ghost">استيراد</Button>
        </div>
      </CardContent>
    </Card>
  );
}

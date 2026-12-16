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
          <CardTitle as="h3">No projects yet</CardTitle>
          <CardDescription>
            Projects collect your files, tasks and people in one place. Create the first one to get
            started.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button>Create project</Button>
          <Button variant="ghost">Import</Button>
        </div>
      </CardContent>
    </Card>
  );
}

import { Separator } from "@/components/okui/separator";

export default function SeparatorStrongExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 text-sm">
      <p className="text-muted-foreground">The default line is the border color.</p>
      <Separator />
      <p className="text-muted-foreground">A strong line stands out on a busy surface.</p>
      <Separator strong />
      <p className="text-muted-foreground">It works with words and variants too.</p>
      <Separator strong label="Section" />
    </div>
  );
}

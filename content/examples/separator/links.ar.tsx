import { Separator } from "@/components/okui/separator";

export default function SeparatorLinksExample() {
  return (
    <nav aria-label="قانونية" className="flex items-center gap-3 text-sm">
      <a href="#privacy" className="underline-offset-4 hover:underline">
        الخصوصية
      </a>
      <Separator orientation="vertical" />
      <a href="#terms" className="underline-offset-4 hover:underline">
        الشروط
      </a>
      <Separator orientation="vertical" />
      <a href="#cookies" className="underline-offset-4 hover:underline">
        ملفات الارتباط
      </a>
    </nav>
  );
}

import { Separator } from "@/components/okui/separator";

export default function SeparatorLinksExample() {
  return (
    <nav aria-label="Legal" className="flex items-center gap-3 text-sm">
      <a href="#privacy" className="underline-offset-4 hover:underline">
        Privacy
      </a>
      <Separator orientation="vertical" />
      <a href="#terms" className="underline-offset-4 hover:underline">
        Terms
      </a>
      <Separator orientation="vertical" />
      <a href="#cookies" className="underline-offset-4 hover:underline">
        Cookies
      </a>
    </nav>
  );
}

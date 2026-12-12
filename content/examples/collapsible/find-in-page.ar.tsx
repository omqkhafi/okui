import {
  Collapsible,
  CollapsibleDescription,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
} from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// hiddenUntilFound keeps the closed panel in the page as hidden="until-found", so the browser's find
// in page, and a link to text inside it, open it. It opens without animation so the match shows at once.
export default function CollapsibleFindInPageExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="outline"
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>
        <CollapsibleTitle>المكونات</CollapsibleTitle>
        <CollapsibleDescription>ابحث في الصفحة عن الهيل</CollapsibleDescription>
      </CollapsibleTrigger>
      <CollapsiblePanel hiddenUntilFound>
        <p>طحين وزبدة وسكر بني وبيض وقليل من الهيل وملح البحر.</p>
      </CollapsiblePanel>
    </Collapsible>
  );
}

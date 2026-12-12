import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// `openOnHover` adds pointer opening and keeps click, keyboard and touch. `delay` and `closeDelay`
// set the pauses, and the pointer can cross the gap into the panel and use it.
export default function PopoverHoverExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Popover openOnHover delay={200} closeDelay={150}>
      <PopoverTrigger render={<Button variant="link" />}>@khalid</PopoverTrigger>
      <PopoverContent arrow>
        <PopoverHeader>
          <PopoverTitle>خالد المنصوري</PopoverTitle>
          <PopoverDescription>مدير هندسة، فريق المنصة.</PopoverDescription>
        </PopoverHeader>
        <PopoverFooter>
          <Button
            size="sm"
            onClick={() => outcome("تمت متابعة @khalid")} // @outcome
          >
            متابعة
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

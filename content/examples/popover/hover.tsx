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
      <PopoverTrigger render={<Button variant="link" />}>@kofi</PopoverTrigger>
      <PopoverContent arrow>
        <PopoverHeader>
          <PopoverTitle>Kofi Mensah</PopoverTitle>
          <PopoverDescription>Engineering manager, platform team.</PopoverDescription>
        </PopoverHeader>
        <PopoverFooter>
          <Button
            size="sm"
            onClick={() => outcome("Followed @kofi")} // @outcome
          >
            Follow
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

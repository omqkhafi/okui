import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// A link preview. Everything in the card is on the page the link goes to: a touch screen has no
// hover, so a tap only follows the link.
export default function PopoverHoverLinkPreviewExample() {
  return (
    <p className="max-w-sm text-sm leading-7">
      Read the{" "}
      <Popover trigger="hover" delay={300} closeDelay={150}>
        <PopoverTrigger href="#roadmap">Q3 roadmap</PopoverTrigger>
        <PopoverContent arrow className="w-80">
          <PopoverHeader>
            <p className="text-xs text-muted-foreground" dir="ltr">
              acme.app
            </p>
            <PopoverTitle className="text-sm">Q3 roadmap</PopoverTitle>
          </PopoverHeader>
          <PopoverDescription>
            What the team ships between July and September, and what moved to Q4.
          </PopoverDescription>
        </PopoverContent>
      </Popover>{" "}
      before the planning meeting.
    </p>
  );
}

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTrigger,
} from "@/components/okui/popover";

// `delay` is how long the pointer rests (or focus stays) before the card opens, 600 ms by default;
// `closeDelay` is how long it stays once the pointer has left the link and the card, 300 ms by
// default. The pointer can cross the gap between them without closing it.
export default function PopoverHoverDelaysExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Popover trigger="hover" delay={0} closeDelay={0}>
        <PopoverTrigger href="#instant">No delay</PopoverTrigger>
        <PopoverContent>
          <PopoverDescription>Opens at once and closes at once.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover trigger="hover">
        <PopoverTrigger href="#default">Default</PopoverTrigger>
        <PopoverContent>
          <PopoverDescription>Opens after 600 ms and closes after 300 ms.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover trigger="hover" delay={1200} closeDelay={800}>
        <PopoverTrigger href="#slow">Slow</PopoverTrigger>
        <PopoverContent>
          <PopoverDescription>Opens after 1.2 s and stays 0.8 s.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}

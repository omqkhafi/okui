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
        <PopoverTrigger href="#instant">بلا تأخير</PopoverTrigger>
        <PopoverContent>
          <PopoverDescription>تُفتح فورًا وتُغلق فورًا.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover trigger="hover">
        <PopoverTrigger href="#default">الافتراضي</PopoverTrigger>
        <PopoverContent>
          <PopoverDescription>تُفتح بعد 600 مللي ثانية وتُغلق بعد 300.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover trigger="hover" delay={1200} closeDelay={800}>
        <PopoverTrigger href="#slow">بطيء</PopoverTrigger>
        <PopoverContent>
          <PopoverDescription>تُفتح بعد 1٫2 ثانية وتبقى 0٫8 ثانية.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}

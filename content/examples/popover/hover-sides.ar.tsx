import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTrigger,
} from "@/components/okui/popover";

// Everything that places a press popover places a hover card too: `side`, `align`, the offsets,
// `collisionPadding` and `arrow`. The logical sides follow the page direction.
export default function PopoverHoverSidesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 px-6 py-16">
      <Popover trigger="hover" delay={200}>
        <PopoverTrigger href="#top">أعلى</PopoverTrigger>
        <PopoverContent side="top" arrow className="w-56">
          <PopoverDescription>يتبع السهم الجهة التي تحطّ عليها البطاقة.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover trigger="hover" delay={200}>
        <PopoverTrigger href="#start">بداية السطر</PopoverTrigger>
        <PopoverContent side="inline-start" align="start" arrow className="w-56">
          <PopoverDescription>يتبع السهم الجهة التي تحطّ عليها البطاقة.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover trigger="hover" delay={200}>
        <PopoverTrigger href="#end">نهاية السطر</PopoverTrigger>
        <PopoverContent side="inline-end" align="end" arrow className="w-56">
          <PopoverDescription>يتبع السهم الجهة التي تحطّ عليها البطاقة.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}

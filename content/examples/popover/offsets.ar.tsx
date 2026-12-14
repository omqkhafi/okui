import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// sideOffset is the gap to the trigger, alignOffset shifts the panel along it, and collisionPadding
// is the room kept from the edges of the window. All three are pixels.
export default function PopoverOffsetsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3 px-6 py-4">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>مسافة واسعة</PopoverTrigger>
        <PopoverContent sideOffset={24}>
          <PopoverTitle>sideOffset 24</PopoverTitle>
          <PopoverDescription>أربعة وعشرون بكسل عن الزر.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>مُزاح</PopoverTrigger>
        <PopoverContent align="start" alignOffset={32}>
          <PopoverTitle>alignOffset 32</PopoverTitle>
          <PopoverDescription>مُزاح 32 بكسل على امتداد الزر.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>هامش</PopoverTrigger>
        <PopoverContent collisionPadding={48}>
          <PopoverTitle>collisionPadding 48</PopoverTitle>
          <PopoverDescription>يبقى على بُعد 48 بكسل من حواف النافذة.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}

import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// The width stops at 20rem and the text wraps. Past two lines, use a Popover.
export default function TooltipLongTextExample() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" />}>حصة التخزين</TooltipTrigger>
      <TooltipContent>
        تتضمن خطتك 15 غيغابايت يتشاركها كل ملف تحتفظ به وكل ملف في سلة المحذوفات. وتُحذف الملفات في
        السلة بعد 30 يومًا.
      </TooltipContent>
    </Tooltip>
  );
}

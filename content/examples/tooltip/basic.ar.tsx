import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function TooltipBasicExample() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" />}>مشاركة</TooltipTrigger>
      <TooltipContent>يمكن لأي شخص لديه الرابط أن يطّلع عليه</TooltipContent>
    </Tooltip>
  );
}

import { Button, ButtonGroup } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Textarea } from "@/components/okui/textarea";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";

export default function ButtonIconToolbarExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent>
        <Textarea className="w-full" aria-label="تعليق" placeholder="اكتب تعليقًا" />
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <ButtonGroup aria-label="نمط النص">
          <Button size="icon-sm" variant="ghost" aria-label="عريض">
            <Icon icon={TextBoldIcon} />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="مائل">
            <Icon icon={TextItalicIcon} />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="تسطير">
            <Icon icon={TextUnderlineIcon} />
          </Button>
        </ButtonGroup>
        <Button size="sm">نشر</Button>
      </CardFooter>
    </Card>
  );
}

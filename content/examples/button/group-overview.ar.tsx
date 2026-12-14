import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonGroupOverviewExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>طلب مراجعة</CardTitle>
        <CardDescription>الطلب 3 من 12، من فريق التصميم.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-between gap-2">
        <ButtonGroup aria-label="الطلبات">
          <Button size="icon-sm" variant="ghost" aria-label="الطلب السابق">
            <Icon icon={ChevronLeftIcon} />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="الطلب التالي">
            <Icon icon={ChevronRightIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="المراجعة">
          <Button size="sm">موافقة</Button>
          <ButtonGroupSeparator />
          <Button size="icon-sm" aria-label="خيارات مراجعة أخرى">
            <Icon icon={ChevronDownIcon} />
          </Button>
        </ButtonGroup>
      </CardFooter>
    </Card>
  );
}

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
        <CardTitle>Review request</CardTitle>
        <CardDescription>Request 3 of 12, from the design team.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-between gap-2">
        <ButtonGroup aria-label="Requests">
          <Button size="icon-sm" variant="ghost" aria-label="Previous request">
            <Icon icon={ChevronLeftIcon} />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="Next request">
            <Icon icon={ChevronRightIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Review">
          <Button size="sm">Approve</Button>
          <ButtonGroupSeparator />
          <Button size="icon-sm" aria-label="More review options">
            <Icon icon={ChevronDownIcon} />
          </Button>
        </ButtonGroup>
      </CardFooter>
    </Card>
  );
}

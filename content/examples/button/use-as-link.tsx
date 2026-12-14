import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { ArrowRightIcon } from "@/lib/okui/icons/arrow-right";

export default function ButtonUseAsLinkExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>New here?</CardTitle>
        <CardDescription>
          The link looks like a button and still goes somewhere: here, to Usage.
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button variant="secondary" render={<a href="#usage" />}>
          Read the guide
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  );
}

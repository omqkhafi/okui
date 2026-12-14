import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { ArrowRightIcon } from "@/lib/okui/icons/arrow-right";

export default function ButtonUseAsLinkExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>جديد هنا؟</CardTitle>
        <CardDescription>يبدو الرابط زرًا ويبقى رابطًا: يأخذك إلى الاستخدام.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button variant="secondary" render={<a href="#usage" />}>
          اقرأ الدليل
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  );
}

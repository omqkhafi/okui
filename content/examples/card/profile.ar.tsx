import { Avatar, AvatarBadge } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// An avatar in a card: the ring of its badge is the color of the card.
export default function CardProfileExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="grid-cols-[auto_1fr_auto] items-center gap-x-3">
        <Avatar size="lg" name="نورة العتيبي" className="row-span-2">
          <AvatarBadge label="متصل" />
        </Avatar>
        <CardTitle>نورة العتيبي</CardTitle>
        <CardDescription>مهندسة برمجيات</CardDescription>
        <CardAction className="col-start-3 row-span-2 row-start-1 self-center">
          <Button size="sm" variant="secondary">
            متابعة
          </Button>
        </CardAction>
      </CardHeader>
      <CardFooter className="gap-6 text-sm text-muted-foreground">
        <span>42 منشورًا</span>
        <span>1,280 متابعًا</span>
      </CardFooter>
    </Card>
  );
}

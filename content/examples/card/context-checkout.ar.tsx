import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Separator } from "@/components/okui/separator";

const items = [
  { name: "كوب خزفي", detail: "طقم من اثنين", price: "36.00 ر.س" },
  { name: "منشفة شاي كتانية", detail: "أخضر فاتح", price: "18.00 ر.س" },
  { name: "إبريق قهوة مقطّرة", detail: "0.8 لتر", price: "88.00 ر.س" },
];

// The summary of an order: a Card for the surface, Separators between the groups of lines, a Badge
// for the discount and a Button to finish. Amounts always run the same way.
export default function CardContextCheckoutExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h3">ملخص الطلب</CardTitle>
        <CardDescription>3 منتجات، يُشحن خلال يومين.</CardDescription>
        <CardAction>
          <Badge variant="success">SPRING10</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.name} className="flex justify-between gap-4">
              <div className="flex flex-col">
                <span className="font-medium">{item.name}</span>
                <span className="text-muted-foreground">{item.detail}</span>
              </div>
              <bdi className="tabular-nums">{item.price}</bdi>
            </li>
          ))}
        </ul>
        <Separator />
        <dl className="flex flex-col gap-2">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">المجموع الفرعي</dt>
            <dd>
              <bdi className="tabular-nums">142.00 ر.س</bdi>
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">الخصم</dt>
            <dd>
              <bdi className="tabular-nums">14.20 ر.س</bdi>
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">الشحن</dt>
            <dd>مجاني</dd>
          </div>
        </dl>
        <Separator strong />
        <p className="flex justify-between text-base font-semibold">
          <span>الإجمالي</span>
          <bdi className="tabular-nums">127.80 ر.س</bdi>
        </p>
      </CardContent>
      <CardFooter>
        <Button fullWidth>ادفع 127.80 ر.س</Button>
      </CardFooter>
    </Card>
  );
}

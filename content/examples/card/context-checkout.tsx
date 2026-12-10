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
  { name: "Ceramic mug", detail: "Set of 2", price: "$36.00" },
  { name: "Linen tea towel", detail: "Sage", price: "$18.00" },
  { name: "Pour-over kettle", detail: "0.8 L", price: "$88.00" },
];

// The summary of an order: a Card for the surface, Separators between the groups of lines, a Badge
// for the discount and a Button to finish. Amounts always run the same way.
export default function CardContextCheckoutExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h3">Order summary</CardTitle>
        <CardDescription>3 items, ships in 2 days.</CardDescription>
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
              <bdi dir="ltr" className="tabular-nums">
                {item.price}
              </bdi>
            </li>
          ))}
        </ul>
        <Separator />
        <dl className="flex flex-col gap-2">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>
              <bdi dir="ltr" className="tabular-nums">
                $142.00
              </bdi>
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Discount</dt>
            <dd>
              <bdi dir="ltr" className="tabular-nums">
                -$14.20
              </bdi>
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd>Free</dd>
          </div>
        </dl>
        <Separator strong />
        <p className="flex justify-between text-base font-semibold">
          <span>Total</span>
          <bdi dir="ltr" className="tabular-nums">
            $127.80
          </bdi>
        </p>
      </CardContent>
      <CardFooter>
        <Button fullWidth>Pay $127.80</Button>
      </CardFooter>
    </Card>
  );
}

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// Every part is optional. The spacing is `--ok-card-spacing`.
export default function CardBasicExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Project update</CardTitle>
        <CardDescription>What changed this week.</CardDescription>
      </CardHeader>
      <CardContent>Three tasks were finished and two are waiting for review.</CardContent>
      <CardFooter>
        <Button size="sm">Open</Button>
      </CardFooter>
    </Card>
  );
}

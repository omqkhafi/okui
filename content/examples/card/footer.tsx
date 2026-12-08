import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";

// The footer is a row in the direction of the page: the first button is at the inline-start.
export default function CardFooterExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Project update</CardTitle>
      </CardHeader>
      <CardContent>Three tasks were finished and two are waiting for review.</CardContent>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm">
          Cancel
        </Button>
        <Button size="sm">Save</Button>
      </CardFooter>
    </Card>
  );
}

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A card from the library as it comes: the radius, the focus ring, the press and the Arabic text
// all come from Foundation. The Shape presets below change every radius with one attribute.
export default function FoundationOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Join the waiting list
            <Badge variant="secondary">Soon</Badge>
          </CardTitle>
          <CardDescription>We write once, when it is ready.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Input
            onValueChange={(value) => outcome(value, "Email")} // @outcome
            fullWidth
            type="email"
            autoComplete="email"
            aria-label="Email"
            placeholder="Email"
          />
          <Label>
            <Checkbox
              onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
              defaultChecked
            />
            Tell me about new features
          </Label>
          <Button>Join</Button>
        </CardContent>
      </Card>
    </div>
  );
}

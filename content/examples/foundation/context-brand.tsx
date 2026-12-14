import type { CSSProperties } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A brand is a few tokens: how round it is, and how large its controls are. Nothing in a component
// changes; the same card is a different product.
const brands = [
  { name: "Studio", shape: "sharp", style: {} },
  { name: "Market", shape: "rounded", style: { "--ok-radius": "0.75rem" } },
  { name: "Play", shape: "rounded", style: { "--ok-radius": "1.5rem" } },
] as const;

export default function FoundationContextBrandExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="grid w-full gap-4 md:grid-cols-3">
      {brands.map((brand) => (
        <div key={brand.name} data-ok-shape={brand.shape} style={brand.style as CSSProperties}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {brand.name}
                <Badge variant="secondary">Soon</Badge>
              </CardTitle>
              <CardDescription>Join the waiting list.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Input
                onValueChange={outcome} // @outcome
                fullWidth
                aria-label="Email"
                placeholder="Email"
              />
              <Button size="sm">Join</Button>
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}

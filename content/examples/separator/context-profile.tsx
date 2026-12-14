import { Avatar, AvatarBadge } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Separator } from "@/components/okui/separator";

const stats = [
  { label: "Posts", value: "42" },
  { label: "Followers", value: "1,280" },
  { label: "Following", value: "96" },
];

// Vertical lines divide the numbers of one row, and a horizontal one divides the row from the
// details. The vertical lines take the height of the row.
export default function SeparatorContextProfileExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
        <Avatar size="lg" name="Ada Lovelace" className="row-span-2">
          <AvatarBadge label="Online" />
        </Avatar>
        <CardTitle as="h3">Ada Lovelace</CardTitle>
        <CardDescription>Mathematician</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex items-stretch justify-between text-center text-sm">
          {stats.map((stat, index) => (
            <li key={stat.label} className="flex flex-1 items-stretch">
              {index > 0 ? <Separator orientation="vertical" /> : null}
              <div className="flex flex-1 flex-col gap-1">
                <span className="text-lg font-semibold tabular-nums">{stat.value}</span>
                <span className="text-muted-foreground">{stat.label}</span>
              </div>
            </li>
          ))}
        </ul>
        <Separator />
        <p className="text-sm text-muted-foreground">
          Wrote the first program for the Analytical Engine.
        </p>
        <Button variant="secondary" fullWidth>
          Follow
        </Button>
      </CardContent>
    </Card>
  );
}

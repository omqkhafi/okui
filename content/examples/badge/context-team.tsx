import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const members = [
  { name: "Ada Lovelace", email: "ada@example.com", role: "Owner", variant: "default" },
  { name: "Grace Hopper", email: "grace@example.com", role: "Admin", variant: "secondary" },
  { name: "Linus Torvalds", email: "linus@example.com", role: "Member", variant: "outline" },
  { name: "Margaret Hamilton", email: "margaret@example.com", role: "Invited", variant: "warning" },
] as const;

// The role is a short label at the end of the row. The email always runs the same way.
export default function BadgeContextTeamExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle as="h3">Team members</CardTitle>
        <CardDescription>People who can open this workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {members.map((member) => (
            <li key={member.email} className="flex items-center gap-3 py-3">
              <Avatar name={member.name} />
              <div className="flex min-w-0 flex-1 flex-col text-sm">
                <span className="truncate font-medium">{member.name}</span>
                <bdi dir="ltr" className="truncate text-muted-foreground">
                  {member.email}
                </bdi>
              </div>
              <Badge variant={member.variant}>{member.role}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

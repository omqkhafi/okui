import { Avatar, AvatarBadge } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Separator } from "@/components/okui/separator";

const comments = [
  {
    name: "Ada Lovelace",
    time: "2 hours ago",
    text: "The new empty state reads much better. Can we reuse it in the reports page?",
    author: true,
    online: true,
  },
  {
    name: "Grace Hopper",
    time: "1 hour ago",
    text: "Yes. I will move it into the shared components this afternoon.",
    author: false,
    online: true,
  },
  {
    name: "Linus Torvalds",
    time: "20 minutes ago",
    text: "Looks good to me. Approving once the tests pass.",
    author: false,
    online: false,
  },
] as const;

// The avatar names the person and its badge says if they are online. Both are text, not color.
export default function AvatarContextCommentsExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle as="h3">Discussion</CardTitle>
        <CardDescription>Three comments on this change.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {comments.map((comment, index) => (
          <div key={comment.name} className="flex flex-col gap-4">
            {index > 0 ? <Separator /> : null}
            <div className="flex gap-3">
              <Avatar name={comment.name}>
                {comment.online ? (
                  <AvatarBadge label="Online" />
                ) : (
                  <AvatarBadge label="Offline" className="bg-muted-foreground" />
                )}
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{comment.name}</span>
                  {comment.author ? <Badge variant="secondary">Author</Badge> : null}
                  <span className="text-muted-foreground">{comment.time}</span>
                </div>
                <p>{comment.text}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

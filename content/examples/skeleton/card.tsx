import { Skeleton } from "@/components/okui/skeleton";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/okui/card";

// The same Card as the real one, with each part's content replaced by a block of its size:
// a 20 px title line, a 20 px description line, three lines of body, and a small button.
export default function SkeletonCardExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-(--ok-control-sm) w-20" />
      </CardFooter>
    </Card>
  );
}

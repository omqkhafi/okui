import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Plan, type PlanStep } from "@/components/okui/plan";

const STEPS: PlanStep[] = [
  { id: "g0", title: "Read the login tests", status: "done" },
  { id: "g1", title: "Find why the token is rejected", status: "done" },
  { id: "g2", title: "Change the expiry check", status: "running" },
  { id: "g3", title: "Run the test suite", status: "pending" },
  { id: "g4", title: "Open a pull request", status: "pending" },
];

// The same steps, grouped.
export default function PlanGroupedExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>To do and completed</CardTitle>
        <CardDescription>
          `grouped` splits the steps, with the one being worked on among those still to do.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan grouped steps={STEPS} />
      </CardContent>
    </Card>
  );
}

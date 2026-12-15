import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Plan, type PlanStep } from "@/components/okui/plan";

const STEPS: PlanStep[] = [
  {
    id: "d0",
    title: "Update the dependencies",
    status: "done",
    details: "Raised three packages to their latest patch.",
  },
  {
    id: "d1",
    title: "Run the test suite",
    status: "running",
    details: "Running 214 tests, 3 files so far.",
  },
  {
    id: "d2",
    title: "Deploy to staging",
    status: "error",
    details: "The deploy was stopped: the health check failed.",
  },
  { id: "d3", title: "Announce the release", status: "pending" },
];

// A step with `details` opens while it runs. `status: "error"` keeps the plan open and says so in words for a screen reader.
export default function PlanDetailsExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Details and failure</CardTitle>
        <CardDescription>
          A step can open to more about it. A failed step keeps the plan open.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan steps={STEPS} />
      </CardContent>
    </Card>
  );
}

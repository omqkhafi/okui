import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const QUERY = `-- Top customers this year
SELECT u.id, u.name, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.created_at > '2026-01-01'
GROUP BY u.id, u.name
ORDER BY orders DESC
LIMIT 10;`;

export default function CodeUseSqlExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A report query</CardTitle>
        <CardDescription>
          Keywords, functions, types, strings and comments each have their color, in either case.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={QUERY} filename="top-customers.sql" language="sql" lineNumbers />
      </CardContent>
    </Card>
  );
}

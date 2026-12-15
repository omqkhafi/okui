import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const QUERY = `-- أفضل العملاء هذا العام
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
        <CardTitle>استعلام تقرير</CardTitle>
        <CardDescription>
          للكلمات المفتاحية والدوال والأنواع والنصوص والتعليقات لونها، بأي حالة أحرف.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={QUERY} filename="top-customers.sql" language="sql" lineNumbers />
      </CardContent>
    </Card>
  );
}

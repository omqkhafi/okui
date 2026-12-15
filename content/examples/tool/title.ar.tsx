import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Tool } from "@/components/okui/tool";

// يستبدل `title` العنوان كله. ويبقى `name` اسم الأداة نفسه، ويضيف `description` تفصيلًا بعده.
export default function ToolTitleExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>عنوانك أنت</CardTitle>
        <CardDescription>
          حين لا يكون العنوان المكتوب هو الجملة التي تريدها، أعطِ عنوانك.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <Tool
          name="search_help"
          state="done"
          title="بحث في صفحتين من المساعدة"
          description="0.4 ث"
          input={{ query: "سياسة الاسترجاع" }}
          output="help/refunds.md, help/returns.md"
        />
        <Tool name="write_file" state="done" title="كتابة notes.md" description="1.2 ث" />
      </CardContent>
    </Card>
  );
}

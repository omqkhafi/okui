import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { StackTrace } from "@/components/okui/stack-trace";

const SAFARI =
  "TypeError: undefined is not an object\nsubmit@https://app.test/assets/form.js:88:14\nonClick@https://app.test/assets/app.js:210:5\ndispatch@https://app.test/assets/vendor.js:2:9031\nwalk@[native code]";

// A frame with no file, such as native code, is plain text.
export default function StackTraceBrowsersExample() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>مكدّسات المتصفحات</CardTitle>
        <CardDescription>
          يكتب Firefox وSafari إطاراتهما بالطريقة الأخرى، وكلتاهما تُقرآن.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <StackTrace error={SAFARI} defaultOpen />
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmationGrants, type ConfirmationGrant } from "@/components/okui/confirmation";

const START: ConfirmationGrant[] = [
  { id: "read_file", name: "read_file", description: "يقرأ ملفات المشروع" },
  { id: "search_files", name: "search_files", description: "يبحث في أسماء الملفات ومحتواها" },
  { id: "run_tests", name: "run_tests", description: "يشغّل اختبارات المشروع" },
];

// The list is yours: remove a grant when `onRevoke` or `onRevokeAll` is called.
export default function ConfirmationGrantsExample() {
  const [grants, setGrants] = useState(START);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>ما سُمح به دائمًا</CardTitle>
        <CardDescription>
          كل ما اخترتَ له «السماح دائمًا» يظهر هنا، وتسحب كل إذن على حدة أو كلها. السحب يجعل الوكيل
          يسأل من جديد.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ConfirmationGrants
          grants={grants}
          onRevoke={(grant) => setGrants((all) => all.filter((item) => item.id !== grant.id))}
          onRevokeAll={() => setGrants([])}
        />
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Button } from "@/components/okui/button";

// Each alert is added to the page after a press, which is when a screen reader should say it.
export default function AlertLiveExample() {
  const [shown, setShown] = useState(false);

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setShown((value) => !value)}
      >
        {shown ? "مسح" : "شغّل الفحص"}
      </Button>
      {shown ? (
        <>
          <Alert tone="success">
            <AlertTitle>هادئ، role="status"</AlertTitle>
            <AlertDescription>كل نوع عدا المدمّر ينتظر حتى ينتهي القارئ من كلامه.</AlertDescription>
          </Alert>
          <Alert tone="destructive">
            <AlertTitle>عاجل، role="alert"</AlertTitle>
            <AlertDescription>التنبيه المدمّر يقاطع، فاستعمله لما لا يحتمل الانتظار.</AlertDescription>
          </Alert>
          <Alert tone="warning" live="assertive">
            <AlertTitle>تحذير جُعل عاجلًا</AlertTitle>
            <AlertDescription>يرفع live="assertive" أي نوع إلى العاجل.</AlertDescription>
          </Alert>
          <Alert tone="info" live="off">
            <AlertTitle>بلا منطقة حية</AlertTitle>
            <AlertDescription>live="off" لرسالة موجودة في الصفحة أصلًا عند تحميلها.</AlertDescription>
          </Alert>
        </>
      ) : null}
    </div>
  );
}

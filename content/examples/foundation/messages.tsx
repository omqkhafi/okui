"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { MessagesProvider, useMessages } from "@/hooks/okui/use-messages";

// A component reads its text from the language of the provider, so one switch changes every text.
function Texts() {
  const messages = useMessages();
  return (
    <ul className="flex flex-col gap-1 text-sm">
      <li>{messages.loading}</li>
      <li>{messages.tryAgain}</li>
    </ul>
  );
}

export default function FoundationMessagesExample() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  return (
    <MessagesProvider lang={lang}>
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-2">
          <Button variant={lang === "en" ? "default" : "secondary"} onClick={() => setLang("en")}>
            English
          </Button>
          <Button variant={lang === "ar" ? "default" : "secondary"} onClick={() => setLang("ar")}>
            العربية
          </Button>
        </div>
        <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
          <Texts />
        </div>
      </div>
    </MessagesProvider>
  );
}

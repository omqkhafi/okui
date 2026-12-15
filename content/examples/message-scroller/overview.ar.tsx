"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";
import { Message, MessageContent } from "@/components/okui/message";
import { MessageScroller, MessageScrollerItem } from "@/components/okui/message-scroller";

type Turn = { id: string; from: "user" | "assistant"; text: string };

const QUESTIONS = ["كيف أبثّ ردًّا؟", "وكيف أوقفه؟", "وماذا عن الأخطاء؟", "هل أعيد المحاولة؟"];
const REPLY =
  "مرّر النص حتى الآن إلى **Markdown** مع `streaming`، واضبط `status` الدور أثناء وصوله.\n\n1. ابدأ الطلب عندما يرسل الشخص.\n2. أضف كل قطعة إلى الردّ.\n3. اجعل `status` قيمة `done` عند انتهائه.\n\nيبقي الإطار السؤال في الأعلى، ويتابع الحافة ما دمت عندها. فإن مررت لأعلى لتقرأ بقي حيث أنت، وعرض زرٌّ طريق العودة إلى الأحدث.\n\nالردّ الطويل مثل هذا مقصود أن يتجاوز أسفل الإطار.";

// الدور الجديد المعلَّم بـ `anchor` يذهب قرب الأعلى مع إطلالة على الدور الذي قبله، ويصل الردّ أسفل الإطار. ولا تُتابَع الحافة الحية إلا ما دام الإطار عندها. مرّر لأعلى أثناء الردّ فيتركك، ويعيدك الزر.
export default function MessageScrollerOverviewExample() {
  const [turns, setTurns] = useState<Turn[]>([
    { id: "t0", from: "user", text: "مرحبًا! ماذا تستطيع أن تفعل؟" },
    { id: "t1", from: "assistant", text: "أجيب عن الأسئلة وأكتب الكود وأشرحه." },
  ]);
  const [busy, setBusy] = useState(false);
  const count = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function ask() {
    const n = count.current++;
    const words = REPLY.split(" ");
    let shown = 0;
    setBusy(true);
    setTurns((all) => [
      ...all,
      { id: `q${n}`, from: "user", text: QUESTIONS[n % QUESTIONS.length] ?? "" },
      { id: `a${n}`, from: "assistant", text: "" },
    ]);
    timer.current = setInterval(() => {
      shown += 3;
      setTurns((all) =>
        all.map((turn) =>
          turn.id === `a${n}` ? { ...turn, text: words.slice(0, shown).join(" ") } : turn,
        ),
      );
      if (shown >= words.length) {
        clearInterval(timer.current);
        setBusy(false);
      }
    }, 70);
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>البثّ داخل محادثة</CardTitle>
        <CardDescription>اسأل، فيذهب السؤال قرب الأعلى ويمتلئ الجواب تحته.</CardDescription>
      </CardHeader>
      <CardContent>
        <MessageScroller className="h-80" label="محادثة عن البثّ" busy={busy}>
          {turns.map((turn, index) => (
            <MessageScrollerItem key={turn.id} id={turn.id} anchor={turn.from === "user"}>
              <Message
                from={turn.from}
                status={busy && index === turns.length - 1 ? "streaming" : "done"}
              >
                <MessageContent>
                  {turn.from === "user" ? (
                    turn.text
                  ) : (
                    <Markdown size="sm" streaming={busy && index === turns.length - 1}>
                      {turn.text}
                    </Markdown>
                  )}
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScroller>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={ask} disabled={busy}>
          {busy ? "جارٍ الرد…" : "اسأل"}
        </Button>
      </CardFooter>
    </Card>
  );
}

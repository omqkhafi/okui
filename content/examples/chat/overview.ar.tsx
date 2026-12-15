"use client";

import { useEffect, useRef, useState } from "react";

import { AttachmentFile, Attachments } from "@/components/okui/attachment";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Markdown } from "@/components/okui/markdown";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageCopy,
  MessageFeedback,
  MessageNotice,
  MessagePending,
  type MessageFeedbackValue,
  type MessageStatus,
} from "@/components/okui/message";
import { MessageScroller, MessageScrollerItem } from "@/components/okui/message-scroller";
import {
  PromptInput,
  PromptInputAction,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/okui/prompt-input";
import { AttachmentIcon } from "@/lib/okui/icons/attachment";
import { RefreshIcon } from "@/lib/okui/icons/refresh";

type Turn = {
  id: string;
  from: "user" | "assistant";
  text: string;
  status: MessageStatus;
  /** The person's turn that this reply answers. */
  prompt?: string;
  files?: File[];
  feedback?: MessageFeedbackValue;
};

const REPLIES = [
  "مرّر النص الذي وصل حتى الآن إلى **Markdown** مع `streaming`، واضبط `status` للدور وهو يصل.\n\n1. ابدأ الطلب حين يرسل الشخص.\n2. أضف كل قطعة إلى الردّ.\n3. اضبط `status` على `done` حين ينتهي.\n\nيُبقي العرض سؤالك قرب الأعلى، ويتبع الجواب ما دمت عند نهايته.",
  "الدور رسالة `Message` واحدة. ضع إجراءاته داخلها:\n\n- **النسخ** يأخذ النص الصريح للردّ.\n- **التقييم** يعلّمه جيدًا أو سيئًا.\n- **حاول مجددًا** يطلب ردًّا جديدًا.\n\nوالأخيران تربطهما أنت بحالتك.",
  "تذهب الملفات إلى `onFiles` حين تُلصق أو تُسقط على الحقل، والرقائق فوق النص هي `Attachment`. أرسلها مع الرسالة، واعرضها من جديد في الدور.",
];

// The model is made up: a wait, then words that arrive in pieces. Swap `respond` for your own request. The state is the whole contract: the turns, and one status for the field and the log.
export default function ChatExample() {
  const [turns, setTurns] = useState<Turn[]>([
    { id: "u0", from: "user", text: "ماذا تستطيع أن تفعل؟", status: "done" },
    {
      id: "a0",
      from: "assistant",
      text: "أجيب عن الأسئلة، وأكتب الشيفرة وأشرحها. اسألني عن شيء.",
      status: "done",
      prompt: "",
    },
  ]);
  const [status, setStatus] = useState<PromptInputStatus>("ready");
  const [files, setFiles] = useState<File[]>([]);
  const picker = useRef<HTMLInputElement>(null);
  const cancel = useRef(() => {});
  const count = useRef(0);
  const ids = useRef(1);
  useEffect(() => () => cancel.current(), []);

  const patch = (id: string, change: Partial<Turn>) =>
    setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...change } : turn)));

  function respond(id: string, prompt: string, fail: boolean) {
    cancel.current();
    setStatus("submitted");
    patch(id, { text: "", status: "pending", prompt });
    const words = (REPLIES[count.current++ % REPLIES.length] ?? "").split(" ");
    let shown = 0;
    let tick: ReturnType<typeof setInterval> | undefined;
    const wait = setTimeout(() => {
      if (fail) {
        patch(id, { status: "error" });
        setStatus("error");
        return;
      }
      setStatus("streaming");
      patch(id, { status: "streaming" });
      tick = setInterval(() => {
        shown += 2;
        patch(id, { text: words.slice(0, shown).join(" ") });
        if (shown >= words.length) {
          clearInterval(tick);
          patch(id, { status: "done" });
          setStatus("ready");
        }
      }, 60);
    }, 800);
    cancel.current = () => {
      clearTimeout(wait);
      clearInterval(tick);
    };
  }

  function send(text: string) {
    const n = ids.current++;
    const sent = files;
    setFiles([]);
    setTurns((all) => [
      ...all,
      { id: `u${n}`, from: "user", text, status: "done", files: sent },
      { id: `a${n}`, from: "assistant", text: "", status: "pending" },
    ]);
    const lead = sent.length ? "وصلني {n} من الملفات. ".replace("{n}", String(sent.length)) : "";
    respond(`a${n}`, lead + text, /خطأ/.test(text));
  }

  function stop() {
    cancel.current();
    const last = turns[turns.length - 1];
    if (last) patch(last.id, { status: "stopped" });
    setStatus("ready");
  }

  const last = turns[turns.length - 1];
  const busy = status === "submitted" || status === "streaming";

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>محادثة</CardTitle>
        <CardDescription>
          اسأل شيئًا، أو أرسل ملفًا، أو أوقف الردّ، أو اكتب «خطأ» لترى فشلًا.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <MessageScroller className="h-96" label="المحادثة" busy={busy}>
          {turns.map((turn) => (
            <MessageScrollerItem key={turn.id} id={turn.id} anchor={turn.from === "user"}>
              <Message from={turn.from} status={turn.status}>
                {turn.files?.length ? (
                  <Attachments variant="inline" className="justify-end">
                    {turn.files.map((file, index) => (
                      <AttachmentFile key={`${file.name}-${index}`} file={file} />
                    ))}
                  </Attachments>
                ) : null}
                {turn.from === "user" ? (
                  turn.text ? (
                    <MessageContent>{turn.text}</MessageContent>
                  ) : null
                ) : (
                  <>
                    {turn.status === "pending" || turn.text ? (
                      <MessageContent>
                        {turn.status === "pending" ? (
                          <MessagePending />
                        ) : (
                          <Markdown size="sm" streaming={turn.status === "streaming"}>
                            {turn.text}
                          </Markdown>
                        )}
                      </MessageContent>
                    ) : null}
                    <MessageNotice>
                      {turn.status === "error" ? (
                        <>
                          فشل الردّ.{" "}
                          <Button
                            variant="link"
                            size="xs"
                            agentConfirm={false}
                            onClick={() => respond(turn.id, turn.prompt ?? "", false)}
                          >
                            إعادة المحاولة
                          </Button>
                        </>
                      ) : undefined}
                    </MessageNotice>
                    {turn.status === "done" ? (
                      <MessageActions>
                        <MessageCopy text={turn.text} />
                        <MessageFeedback
                          value={turn.feedback ?? null}
                          onValueChange={(feedback) => patch(turn.id, { feedback })}
                        />
                        {turn === last && turn.prompt ? (
                          <MessageAction
                            label="حاول مجددًا"
                            disabled={busy}
                            onClick={() => respond(turn.id, turn.prompt ?? "", false)}
                          >
                            <Icon icon={RefreshIcon} />
                          </MessageAction>
                        ) : null}
                      </MessageActions>
                    ) : null}
                  </>
                )}
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScroller>

        <PromptInput
          status={status}
          onStop={stop}
          onSubmit={send}
          allowEmpty={files.length > 0}
          onFiles={(added) => setFiles((all) => [...all, ...added])}
        >
          {files.length > 0 ? (
            <PromptInputHeader>
              <Attachments variant="inline">
                {files.map((file, index) => (
                  <AttachmentFile
                    key={`${file.name}-${index}`}
                    file={file}
                    onRemove={() => setFiles((all) => all.filter((_, at) => at !== index))}
                  />
                ))}
              </Attachments>
            </PromptInputHeader>
          ) : null}
          <PromptInputTextarea placeholder="اسأل أي شيء" />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputAction label="إرفاق ملف" onClick={() => picker.current?.click()}>
                <Icon icon={AttachmentIcon} />
              </PromptInputAction>
              <input
                ref={picker}
                type="file"
                multiple
                hidden
                onChange={(event) => {
                  setFiles((all) => [...all, ...Array.from(event.target.files ?? [])]);
                  event.target.value = "";
                }}
              />
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </CardContent>
    </Card>
  );
}

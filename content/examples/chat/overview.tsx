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
  "Pass the text so far to **Markdown** with `streaming`, and set the turn's `status` while it arrives.\n\n1. Start the request when the person sends.\n2. Append each piece to the reply.\n3. Set `status` to `done` when it ends.\n\nThe view keeps your question near the top and follows the answer only while you are at its end.",
  "A turn is one `Message`. Put its actions inside it:\n\n- **Copy** takes the plain text of the reply.\n- **Feedback** marks it good or bad.\n- **Try again** asks for a new one.\n\nThe last two are yours to wire to your own state.",
  "Files go to `onFiles` when they are pasted or dropped on the field, and the chips above the text are `Attachment`s. Send them with the message, and show them again on the turn.",
];

// The model is made up: a wait, then words that arrive in pieces. Swap `respond` for your own request. The state is the whole contract: the turns, and one status for the field and the log.
export default function ChatExample() {
  const [turns, setTurns] = useState<Turn[]>([
    { id: "u0", from: "user", text: "What can you do?", status: "done" },
    {
      id: "a0",
      from: "assistant",
      text: "I can answer questions, write code and explain it. Ask me something.",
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
    const lead = sent.length ? "I got {n} file(s). ".replace("{n}", String(sent.length)) : "";
    respond(`a${n}`, lead + text, /error/i.test(text));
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
        <CardTitle>Chat</CardTitle>
        <CardDescription>
          Ask something, send a file, stop the reply, or type “error” to see a failure.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <MessageScroller className="h-96" label="Conversation" busy={busy}>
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
                          The reply failed.{" "}
                          <Button
                            variant="link"
                            size="xs"
                            agentConfirm={false}
                            onClick={() => respond(turn.id, turn.prompt ?? "", false)}
                          >
                            Retry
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
                            label="Try again"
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
          <PromptInputTextarea placeholder="Ask anything" />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputAction label="Attach a file" onClick={() => picker.current?.click()}>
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

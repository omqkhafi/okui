"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { InputGroup, InputGroupAddon, InputGroupText } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";

const LIMIT = 280;

type Comment = { id: number; author: string; time: string; text: string };

const first: Comment[] = [
  { id: 1, author: "ليلى حداد", time: "قبل ساعتين", text: "التصميم الجديد أوضح بكثير." },
  { id: 2, author: "عمر الخطيب", time: "قبل ساعة", text: "أتفق. أجمل ما فيه تباعد الترويسة." },
];

// A comment thread. The composer is a Textarea in an InputGroup: the counter and the Send button
// are addons, and Ctrl or Command + Enter sends from the keyboard.
export default function TextareaContextCommentExample() {
  const [comments, setComments] = useState(first);
  const [value, setValue] = useState("");

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setComments((list) => [
      ...list,
      { id: list.length + 1, author: "أنت", time: "الآن", text: trimmed },
    ]);
    setValue("");
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-3">
            <Avatar size="sm" name={comment.author} />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm font-medium">
                {comment.author}{" "}
                <span className="font-normal text-muted-foreground">{comment.time}</span>
              </p>
              <p className="text-sm break-words">{comment.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <InputGroup fullWidth>
        <Textarea
          fullWidth
          aria-label="أضف تعليقًا"
          placeholder="أضف تعليقًا"
          maxLength={LIMIT}
          value={value}
          onValueChange={setValue}
          submitShortcut="mod+enter"
          onSubmit={send}
        />
        <InputGroupAddon align="block-end">
          <InputGroupText>
            {value.length} / {LIMIT}
          </InputGroupText>
          <Button
            size="xs"
            className="ms-auto"
            disabled={!value.trim()}
            onClick={() => send(value)}
          >
            تعليق
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

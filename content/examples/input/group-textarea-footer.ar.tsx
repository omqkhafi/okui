"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { InputGroup, InputGroupAddon, InputGroupText } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";

const LIMIT = 200;

export default function InputGroupTextareaFooterExample() {
  const [value, setValue] = useState("");
  return (
    <div className="w-full max-w-sm">
      <InputGroup fullWidth>
        <Textarea
          fullWidth
          aria-label="الرسالة"
          placeholder="اكتب ردًا"
          maxLength={LIMIT}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <InputGroupAddon align="block-end">
          <InputGroupText>
            {value.length} / {LIMIT}
          </InputGroupText>
          <Button size="xs" className="ms-auto" disabled={!value}>
            إرسال
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

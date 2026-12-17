// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Message,
  MessageActions,
  MessageAvatar,
  MessageBranches,
  MessageContent,
  MessageCopy,
  MessageFeedback,
  MessageNotice,
  MessagePending,
} from "../../registry/okui/components/message";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Message", () => {
  test("a turn is an article named for who spoke", () => {
    expect(html(<Message from="user" />)).toContain(`aria-label="${en.message.you}"`);
    expect(html(<Message from="assistant" />)).toContain(`aria-label="${en.message.assistant}"`);
    expect(html(<Message from="user" aria-label="Sara" />)).toContain('aria-label="Sara"');
    expect(html(<Message from="user" />)).toStartWith("<article");
  });

  test("a turn that is on its way is busy, and says where it stands", () => {
    expect(html(<Message from="assistant" status="pending" />)).toContain('aria-busy="true"');
    expect(html(<Message from="assistant" status="streaming" />)).toContain('aria-busy="true"');
    const done = html(<Message from="assistant" status="done" />);
    expect(done).not.toContain("aria-busy");
    expect(done).toContain('data-status="done"');
  });

  test("a person's turn is a fill at the end, in the direction of its own letters", () => {
    const user = html(
      <Message from="user">
        <MessageContent>مرحبا</MessageContent>
      </Message>,
    );
    expect(user).toContain("items-end");
    expect(user).toContain('dir="auto"');
    expect(user).toContain("max-w-4/5");
    expect(user).toContain("bg-(--ok-fill-2)");
  });

  test("a reply is flat and takes the whole width", () => {
    const reply = html(
      <Message from="assistant">
        <MessageContent>Hello</MessageContent>
      </Message>,
    );
    expect(reply).toContain("items-stretch");
    expect(reply).toContain("w-full");
    expect(reply).not.toContain("bg-(--ok-fill-2)");
    expect(reply).not.toContain("max-w-4/5");
  });

  test("uses logical classes only", () => {
    const out = html(
      <Message from="user">
        <MessageContent>x</MessageContent>
        <MessageActions>
          <MessageBranches count={3} />
        </MessageActions>
      </Message>,
    );
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("MessageActions", () => {
  test("are a named group that shows on hover or focus, and always on touch", () => {
    const out = html(<MessageActions />);
    expect(out).toContain('role="group"');
    expect(out).toContain(`aria-label="${en.message.actions}"`);
    expect(out).toContain("opacity-0");
    expect(out).toContain("group-focus-within/message:opacity-100");
    expect(out).toContain("pointer-coarse:opacity-100");
  });

  test("`always` never hides them", () => {
    expect(html(<MessageActions reveal="always" />)).not.toContain("opacity-0");
  });

  test("an icon button is named by its tooltip alone", () => {
    const out = html(<MessageCopy text="hi" />);
    expect(out).toContain('type="button"');
    expect(out).not.toMatch(/<button[^>]*aria-label="/);
    expect(out).toMatch(/<button[^>]*aria-labelledby="[^"]+"/);
    expect(out).toContain(">Copy</div>");
  });
});

describe("MessageFeedback", () => {
  test("two toggles, of which the answer is on", () => {
    const up = html(<MessageFeedback defaultValue="up" />);
    expect(up.match(/aria-pressed="true"/g)?.length).toBe(1);
    expect(up.match(/aria-pressed="false"/g)?.length).toBe(1);
    expect(html(<MessageFeedback />).match(/aria-pressed="false"/g)?.length).toBe(2);
    expect(
      html(<MessageFeedback value="down" defaultValue="up" />).indexOf('aria-pressed="true"'),
    ).toBeGreaterThan(html(<MessageFeedback value="up" />).indexOf('aria-pressed="true"'));
  });
});

describe("MessageBranches", () => {
  test("shows the position and says it to a screen reader", () => {
    const out = html(<MessageBranches count={3} defaultIndex={1} />);
    expect(out).toContain("2 / 3");
    expect(out).toContain(en.message.versionOf(2, 3));
    expect(out).toContain('aria-live="polite"');
  });

  test("the first has no way back and the last no way on", () => {
    const first = html(<MessageBranches count={3} index={0} />);
    const disabled = (text: string) =>
      [...text.matchAll(/<button[^>]*\sdisabled=""/g)].map((m) => m.index);
    expect(disabled(first).length).toBe(1);
    expect(disabled(first)[0]).toBeLessThan(first.indexOf("1 / 3"));
    const last = html(<MessageBranches count={3} index={2} />);
    expect(disabled(last).length).toBe(1);
    expect(disabled(last)[0]).toBeGreaterThan(last.indexOf("3 / 3"));
  });

  test("a single version shows nothing, and an index out of range is held in", () => {
    expect(html(<MessageBranches count={1} />)).toBe("");
    expect(html(<MessageBranches count={2} index={9} />)).toContain("2 / 2");
  });

  test("the arrows face the direction of reading", () => {
    expect(html(<MessageBranches count={2} />)).toContain("rtl:rotate-180");
  });
});

describe("pending and notices", () => {
  test("pending is three dots announced once", () => {
    const out = html(<MessagePending />);
    expect(out).toContain('data-variant="dots"');
    expect(out).toContain(en.message.pending);
  });

  test("a failed turn is an alert, a stopped one a status, any other nothing", () => {
    const failed = html(
      <Message from="assistant" status="error">
        <MessageNotice />
      </Message>,
    );
    expect(failed).toContain('role="alert"');
    expect(failed).toContain(en.message.error);
    const stopped = html(
      <Message from="assistant" status="stopped">
        <MessageNotice>Cut short</MessageNotice>
      </Message>,
    );
    expect(stopped).toContain('role="status"');
    expect(stopped).toContain("Cut short");
    expect(
      html(
        <Message from="assistant" status="done">
          <MessageNotice />
        </Message>,
      ),
    ).not.toContain("message-notice");
  });

  test("the avatar is named", () => {
    const out = html(<MessageAvatar name="Sara Ali" />);
    expect(out).toContain("SA");
    expect(out).toContain("Sara Ali");
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    for (const key of Object.keys(en.message) as (keyof typeof en.message)[]) {
      const enValue = en.message[key];
      const arValue = ar.message[key];
      const english = typeof enValue === "function" ? enValue(2, 3) : enValue;
      const arabic = typeof arValue === "function" ? arValue(2, 3) : arValue;
      expect(english.length).toBeGreaterThan(0);
      expect(arabic).toMatch(/[؀-ۿ]/);
    }
    expect(ar.message.versionOf(2, 3)).toContain("2");
    expect(ar.message.versionOf(2, 3)).toContain("3");
  });
});

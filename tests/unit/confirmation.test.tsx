// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Confirmation } from "../../registry/okui/components/confirmation";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
// The opening tag of the button whose text is `text`.
const buttonOf = (out: string, text: string) =>
  out.match(new RegExp(`<button[^>]*>(?:(?!</button>).)*>${text}</span></button>`))?.[0] ?? "";

describe("Confirmation, asking", () => {
  test("is a named group whose title is an alert, with the name kept left to right", () => {
    const out = html(<Confirmation name="delete_files" />);
    expect(out).toContain('role="group"');
    expect(out).toMatch(/aria-labelledby="([^"]+)-title"/);
    expect(out).toMatch(/<p id="[^"]+-title" role="alert"/);
    expect(out).toContain(en.confirmation.requested);
    expect(out).toMatch(/<bdi dir="ltr"[^>]*>delete_files<\/bdi>\?/);
    expect(out).toContain('data-state="requested"');
  });

  test("describes itself when there is a description", () => {
    const out = html(<Confirmation name="a" description="Deletes 14 files" />);
    expect(out).toContain("Deletes 14 files");
    expect(out).toMatch(/aria-describedby="[^"]+-description"/);
    expect(html(<Confirmation name="a" />)).not.toContain("aria-describedby");
  });

  test("Allow and Deny are buttons, and Allow is marked for agents", () => {
    const out = html(<Confirmation name="a" />);
    const allow = buttonOf(out, "Allow");
    expect(allow).toContain(`data-agent-confirm="${en.confirmByPerson}"`);
    const deny = buttonOf(out, "Deny");
    expect(deny).not.toContain("data-agent-confirm");
    expect(out).toContain('type="button"');
  });

  test("Always allow is offered only when asked for, and is marked too", () => {
    expect(html(<Confirmation name="a" />)).not.toContain(en.confirmation.alwaysAllow);
    const out = html(<Confirmation name="a" always />);
    const always = buttonOf(out, "Always allow");
    expect(always).toContain("data-agent-confirm");
  });

  test("a destructive call makes Allow destructive", () => {
    expect(html(<Confirmation name="a" destructive />)).toContain('data-variant="destructive"');
    expect(html(<Confirmation name="a" />)).not.toContain('data-variant="destructive"');
  });

  test("buttons can be turned off, and children show under the description", () => {
    const out = html(
      <Confirmation name="a" disabled>
        <pre data-x="input">{"{}"}</pre>
      </Confirmation>,
    );
    expect(out.match(/\sdisabled=""/g)?.length).toBe(2);
    expect(out).toContain('data-x="input"');
  });

  test("a title replaces the question", () => {
    const out = html(<Confirmation name="a" title="Delete 14 files from the project?" />);
    expect(out).toContain("Delete 14 files from the project?");
    expect(out).not.toContain(en.confirmation.requested);
  });
});

describe("Confirmation, answered", () => {
  test("approved is one quiet line with no buttons and no alert", () => {
    const out = html(<Confirmation name="a" state="approved" />);
    expect(out).toContain(en.confirmation.approved);
    expect(out).toContain('data-state="approved"');
    expect(out).not.toContain("<button");
    expect(out).not.toContain('role="alert"');
    expect(out).not.toContain('role="group"');
    expect(out).not.toContain("?");
  });

  test("always allowed says so, once only does not", () => {
    expect(html(<Confirmation name="a" state="approved" scope="always" />)).toContain(
      en.confirmation.alwaysAllowed,
    );
    expect(html(<Confirmation name="a" state="approved" scope="once" />)).not.toContain(
      en.confirmation.alwaysAllowed,
    );
  });

  test("a title of your own is followed by the answer in a word", () => {
    const allowed = html(<Confirmation name="a" state="approved" title="Delete 14 files?" />);
    expect(allowed).toContain("Delete 14 files?");
    expect(allowed).toContain(en.confirmation.answerAllowed);
    const denied = html(<Confirmation name="a" state="denied" title="Delete 14 files?" />);
    expect(denied).toContain(en.confirmation.answerDenied);
    expect(html(<Confirmation name="a" state="approved" />)).not.toContain(
      `· ${en.confirmation.answerAllowed}`,
    );
  });

  test("denied is a line too", () => {
    const out = html(<Confirmation name="a" state="denied" />);
    expect(out).toContain(en.confirmation.denied);
    expect(out).not.toContain("<button");
  });

  test("uses logical classes only", () => {
    const out = html(<Confirmation name="a" always destructive description="x" />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages say every part, and end the question their own way", () => {
    for (const key of Object.keys(en.confirmation) as (keyof typeof en.confirmation)[]) {
      expect(ar.confirmation[key]).toMatch(/[؀-ۿ]/);
    }
    expect(ar.confirmation.question).toBe("؟");
  });
});

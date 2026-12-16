// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  getInitials,
} from "../../registry/okui/components/avatar";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardTargetClass,
} from "../../registry/okui/components/card";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const read = (path: string) => readFileSync(join(root, path), "utf8");
const avatarSource = read("registry/okui/components/avatar.tsx");
const cardSource = read("registry/okui/components/card.tsx");

// What the server sends: the markup of the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

describe("getInitials", () => {
  test("Latin: the first letters of the first and the last word", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("ada lovelace")).toBe("AL");
    expect(getInitials("Margaret Heafield Hamilton")).toBe("MH");
    expect(getInitials("  Grace   Hopper  ")).toBe("GH");
    expect(getInitials("Ali bin Salem")).toBe("AS");
  });

  test("Latin: the first two letters of a single word, one for a single letter", () => {
    expect(getInitials("Linus")).toBe("LI");
    expect(getInitials("ada")).toBe("AD");
    expect(getInitials("A")).toBe("A");
  });

  test("Latin: punctuation between words is not a letter, and an accent stays on its letter", () => {
    expect(getInitials("(Ada) [Lovelace]")).toBe("AL");
    expect(getInitials("Mary-Jane O'Neil")).toBe("MO");
    expect(getInitials("émile zola")).toBe("ÉZ");
  });

  test("Arabic: a letter from the first and the last word, a leading ال skipped", () => {
    expect(getInitials("نورة العتيبي")).toBe("نع");
    expect(getInitials("عبد الله")).toBe("عل");
    expect(getInitials("محمد بن سلمان آل سعود")).toBe("مس");
    expect(getInitials("الجوهرة الشمري")).toBe("جش");
  });

  test("Arabic: one letter for a single word, and the article is skipped there too", () => {
    expect(getInitials("الجوهرة")).toBe("ج");
    expect(getInitials("نورة")).toBe("ن");
    expect(getInitials("ٱلرحمن")).toBe("ر");
  });

  test("Arabic: a word that is only the article keeps it", () => {
    expect(getInitials("ال")).toBe("ا");
  });

  test("Arabic: diacritics and tatweel are ignored", () => {
    expect(getInitials("اَلْجَوْهَرَة")).toBe("ج");
    expect(getInitials("ـــمحمد")).toBe("م");
    expect(getInitials("مُحَمَّد الْعُتَيْبِي")).toBe("مع");
    expect([...getInitials("عبد الله")]).toHaveLength(2);
  });

  test("an emoji is kept whole, with its modifiers and joiners", () => {
    expect(getInitials("😀 Smith")).toBe("😀S");
    expect(getInitials("👩🏽‍💻")).toBe("👩🏽‍💻");
    expect(getInitials("👩🏽‍💻 Ada")).toBe("👩🏽‍💻A");
    expect(getInitials("🇸🇦 Riyadh")).toBe("🇸🇦R");
  });

  test("empty, blank and letterless names give an empty string", () => {
    expect(getInitials("")).toBe("");
    expect(getInitials("   ")).toBe("");
    expect(getInitials("---")).toBe("");
    expect(getInitials(undefined)).toBe("");
    expect(getInitials(null)).toBe("");
  });

  test("a mixed name follows the script of its first word", () => {
    expect(getInitials("محمد Smith")).toBe("مS");
    expect(getInitials("Smith محمد")).toBe("Sم");
    expect(getInitials("山田太郎")).toBe("山田");
  });
});

describe("Avatar on the server", () => {
  test("is a span with the default size, and its box is the size token", () => {
    const html = server(<Avatar name="Ada Lovelace" />);
    expect(html).toMatch(/^<span /);
    expect(html).toContain('data-slot="avatar"');
    expect(html).toContain('data-size="default"');
    expect(html).toContain("size-(--ok-avatar-size)");
    expect(html).toContain("[--ok-avatar-size:var(--ok-avatar-md)]");
  });

  test("the four sizes come from four tokens, and nothing in the file is a pixel size", () => {
    for (const [size, token] of [
      ["sm", "sm"],
      ["default", "md"],
      ["lg", "lg"],
      ["xl", "xl"],
    ] as const) {
      const html = server(<Avatar size={size} />);
      expect(html).toContain(`data-size="${size}"`);
      expect(html).toContain(`[--ok-avatar-size:var(--ok-avatar-${token})]`);
    }
    expect(avatarSource).not.toMatch(/size-\[\d+px\]|\bsize-(6|8|10|14)\b/);
  });

  test("the radius is the avatar token, and a shape changes only that", () => {
    expect(server(<Avatar />)).toContain("rounded-(--ok-radius-avatar)");
    expect(server(<Avatar />)).not.toContain("data-shape");
    const circle = server(<Avatar shape="circle" />);
    expect(circle).toContain('data-shape="circle"');
    expect(circle).toContain("rounded-(--ok-radius-full)");
    expect(circle).not.toContain("rounded-(--ok-radius-avatar)");
    const rounded = server(<Avatar shape="rounded" />);
    expect(rounded).toContain("rounded-(--ok-radius-control)");
  });

  test("a className radius replaces the radius of the avatar and of its shape", () => {
    expect(server(<Avatar className="rounded-sm" />)).not.toContain("rounded-(--ok-radius-avatar)");
    const shaped = server(<Avatar shape="rounded" className="rounded-sm" />);
    expect(shaped).toContain("rounded-sm");
    expect(shaped).not.toContain("rounded-(--ok-radius-control)");
  });

  test("with a name, the fallback shows the initials and says the whole name, once", () => {
    const html = server(
      <Avatar name="Ada Lovelace">
        <AvatarFallback />
      </Avatar>,
    );
    expect(html).toMatch(/<span[^>]*aria-hidden="true"[^>]*>AL<\/span>/);
    expect(html).toMatch(/<span class="sr-only">Ada Lovelace<\/span>/);
    expect(html.match(/Ada Lovelace/g)).toHaveLength(1);
  });

  test("Arabic initials are kept from joining, and the name is the visually hidden text", () => {
    const html = server(
      <Avatar name="نورة العتيبي">
        <AvatarFallback />
      </Avatar>,
    );
    expect(html).toContain("ن‌ع");
    expect(html).toContain('<span class="sr-only">نورة العتيبي</span>');
  });

  test("with no name and no children it is the user glyph, never a question mark", () => {
    const html = server(<Avatar />);
    expect(html).toContain("<svg");
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("?");
    expect(html).not.toContain("sr-only");
    expect(server(<Avatar name="">{<AvatarFallback />}</Avatar>)).toContain("<svg");
    expect(server(<Avatar name="---" />)).toContain("<svg");
  });

  test("children of the fallback replace the initials, and the name is still said", () => {
    const html = server(
      <Avatar name="Ada Lovelace">
        <AvatarFallback>AL!</AvatarFallback>
      </Avatar>,
    );
    expect(html).toContain(">AL!<");
    expect(html).toContain('<span class="sr-only">Ada Lovelace</span>');
    const plain = server(
      <Avatar>
        <AvatarFallback>Team</AvatarFallback>
      </Avatar>,
    );
    expect(plain).toContain(">Team<");
    expect(plain).not.toContain("sr-only");
  });

  test("the image takes the name as its alt, unless it has its own", () => {
    const named = server(
      <Avatar name="Ada Lovelace">
        <AvatarImage src="/ada.png" />
        <AvatarFallback />
      </Avatar>,
    );
    expect(named).toContain('alt="Ada Lovelace"');
    const own = server(
      <Avatar name="Ada Lovelace">
        <AvatarImage src="/ada.png" alt="" />
        <AvatarFallback />
      </Avatar>,
    );
    expect(own).toContain('alt=""');
    expect(own).not.toContain('alt="Ada Lovelace"');
  });

  test("the image is a real img, fades through opacity and has the 200 ms duration", () => {
    const html = server(
      <Avatar name="Ada">
        <AvatarImage src="/ada.png" />
      </Avatar>,
    );
    expect(html).toContain('<img alt="Ada"');
    expect(html).toContain("transition-opacity");
    expect(html).toContain("duration-(--ok-dur-base)");
    expect(html).toContain("motion-reduce:transition-none");
    expect(html).toContain('data-loading-status="idle"');
  });

  test("with no children it shows the fallback", () => {
    expect(server(<Avatar name="Ada Lovelace" />)).toContain('data-slot="avatar-fallback"');
  });

  test("a delay is passed to the fallback, so the server shows nothing yet", () => {
    const html = server(
      <Avatar name="Ada">
        <AvatarImage src="/ada.png" />
        <AvatarFallback delay={600} />
      </Avatar>,
    );
    // UI SDK waits on the client and shows the fallback at once on the server only without a delay.
    expect(html).not.toContain('data-slot="avatar-fallback"');
  });

  test("rendered as a button it is named while the image loads, with the name as aria-label", () => {
    const html = server(
      <Avatar name="Ada Lovelace" render={<button type="button" />}>
        <AvatarImage src="/ada.png" />
        <AvatarFallback delay={600} />
      </Avatar>,
    );
    expect(html).toMatch(/<button /);
    expect(html).toContain('aria-label="Ada Lovelace"');
    expect(html).toContain('type="button"');
  });

  test("a link is named too, and a plain avatar gets no aria-label, since a span cannot have one", () => {
    expect(server(<Avatar name="Ada" render={<a href="#ada" />} />)).toContain('aria-label="Ada"');
    expect(server(<Avatar name="Ada" role="button" />)).toContain('aria-label="Ada"');
    expect(server(<Avatar name="Ada" />)).not.toContain("aria-label");
  });

  test("the author's own label wins", () => {
    const own = server(<Avatar name="Ada" aria-label="Open profile" render={<button />} />);
    expect(own).toContain('aria-label="Open profile"');
    expect(own).not.toContain('aria-label="Ada"');
    const by = server(<Avatar name="Ada" aria-labelledby="who" render={<button />} />);
    expect(by).not.toContain("aria-label=");
  });

  test("an avatar has no tab stop of its own", () => {
    expect(server(<Avatar name="Ada" />)).not.toContain("tabindex");
  });
});

describe("AvatarBadge", () => {
  test("is a labelled image at the end corner, sized by the avatar, with a ring", () => {
    const html = server(
      <Avatar name="Ada" size="lg">
        <AvatarFallback />
        <AvatarBadge label="Online" />
      </Avatar>,
    );
    expect(html).toContain('data-slot="avatar-badge"');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Online"');
    expect(html).toContain("end-0");
    expect(html).toContain("bottom-0");
    expect(html).toContain("group-data-[size=sm]/avatar:size-2");
    expect(html).toContain("group-data-[size=xl]/avatar:size-3.5");
    expect(html).toContain("ring-2");
    expect(html).toContain("var(--ok-avatar-ring,var(--background))");
  });

  test("without a label it is hidden from assistive technology, and it warns in development", () => {
    const html = server(<AvatarBadge />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("role=");
    expect(avatarSource).toContain('warnOnce("avatarBadgeNeedsLabel")');
  });

  test("a className color replaces the default", () => {
    const html = server(<AvatarBadge label="Away" className="bg-warning" />);
    expect(html).toContain("bg-warning");
    expect(html).not.toContain("bg-success");
  });
});

describe("AvatarGroup", () => {
  test("is a labelled group, and its size reaches the avatars that set none", () => {
    const html = server(
      <AvatarGroup aria-label="Team" size="lg">
        <Avatar name="Ada" />
        <Avatar name="Grace" size="sm" />
      </AvatarGroup>,
    );
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Team"');
    expect(html).toContain('data-slot="avatar-group"');
    expect(html.match(/data-size="lg"/g)).toHaveLength(2);
    expect(html.match(/data-size="sm"/g)).toHaveLength(1);
  });

  test("overlaps with logical margins, and every physical word stays out of it", () => {
    const html = server(<AvatarGroup aria-label="Team" />);
    expect(html).toContain("*:not-first:-ms-(--ok-avatar-overlap)");
    expect(avatarSource).not.toMatch(/-ml-|-mr-|\bml-|\bmr-|translate-x-\[-/);
  });

  test("parts in CSS only: sibling selectors, the direction token, hover-capable and motion-safe", () => {
    const html = server(<AvatarGroup aria-label="Team" />)
      .replaceAll("&amp;", "&")
      .replaceAll("&gt;", ">");
    expect(html).toContain("motion-safe:[@media(hover:hover)]:[&>*:has(~*:hover)]");
    expect(html).toContain("motion-safe:[@media(hover:hover)]:[&>*:hover~*]");
    expect(html.match(/var\(--ok-dir\)/g)).toHaveLength(2);
    expect(avatarSource).not.toMatch(/onMouse|onPointer|mouseenter|pointerenter/);
  });

  test("entering avatars start from 0.6 in a starting style, once the group is mounted", () => {
    const html = server(<AvatarGroup aria-label="Team" />);
    expect(html).toContain("data-mounted:motion-safe:*:starting:scale-60");
    expect(html).toContain("*:transition-[translate,scale]");
    expect(html).toContain("*:duration-(--ok-dur-swap-in)");
    // Not mounted on the server: the entrance is for avatars that arrive later.
    expect(html).not.toContain("data-mounted=");
  });

  test("warns in development when it has no label", () => {
    expect(avatarSource).toContain('warnOnce("avatarGroupNeedsLabel")');
  });
});

describe("AvatarGroupCount", () => {
  test("shows +N in left-to-right text, and is a span that says nothing else", () => {
    const html = server(<AvatarGroupCount count={3} />);
    expect(html).toMatch(/^<span /);
    expect(html).toContain('<bdi dir="ltr"');
    expect(html).toContain(">+3<");
    expect(html).not.toContain("aria-label");
    expect(html).not.toContain("<button");
  });

  test("the count is written with Western digits and a separator", () => {
    expect(server(<AvatarGroupCount count={1234} />)).toContain(">+1,234<");
  });

  test("with onClick it is a button named by the two strings, in the language of the page", () => {
    const english = server(<AvatarGroupCount count={3} onClick={() => {}} />);
    expect(english).toMatch(/^<button /);
    expect(english).toContain('aria-label="Show 3 more"');
    expect(english).toContain('type="button"');
    const arabic = server(
      <MessagesProvider lang="ar">
        <AvatarGroupCount count={3} onClick={() => {}} />
      </MessagesProvider>,
    );
    expect(arabic).toContain('aria-label="عرض المزيد +3"');
  });

  test("once expanded it is named Show fewer and says it is expanded", () => {
    const html = server(<AvatarGroupCount count={3} expanded onClick={() => {}} />);
    expect(html).toContain('aria-label="Show fewer"');
    expect(html).toContain('aria-expanded="true"');
    const arabic = server(
      <MessagesProvider lang="ar">
        <AvatarGroupCount count={3} expanded onClick={() => {}} />
      </MessagesProvider>,
    );
    expect(arabic).toContain('aria-label="عرض أقل"');
    const closed = server(<AvatarGroupCount count={3} expanded={false} onClick={() => {}} />);
    expect(closed).toContain('aria-expanded="false"');
  });

  test("the author's aria-label wins", () => {
    const html = server(<AvatarGroupCount count={3} aria-label="More people" onClick={() => {}} />);
    expect(html).toContain('aria-label="More people"');
  });

  test("the group does not expand by itself", () => {
    expect(avatarSource).not.toMatch(/useState/);
  });
});

describe("messages of Avatar", () => {
  test("the two names of the count button and the two warnings", () => {
    expect(en.avatarShowMore).toBe("Show {n} more");
    expect(en.avatarShowFewer).toBe("Show fewer");
    expect(ar.avatarShowMore).toBe("عرض المزيد +{n}");
    expect(ar.avatarShowFewer).toBe("عرض أقل");
    for (const messages of [en, ar]) {
      expect(messages.avatarBadgeNeedsLabel.length).toBeGreaterThan(0);
      expect(messages.avatarGroupNeedsLabel.length).toBeGreaterThan(0);
    }
  });

  test("the count strings have no plural forms: one string each, one placeholder", () => {
    for (const text of [en.avatarShowMore, ar.avatarShowMore]) {
      expect(text.match(/\{n\}/g)).toHaveLength(1);
    }
    expect(typeof en.avatarShowMore).toBe("string");
    expect(typeof ar.avatarShowMore).toBe("string");
  });

  test("no English is written in the component", () => {
    expect(strip(avatarSource)).not.toMatch(/Show \{?n?\}? ?more|Show fewer|Online|"\?"/);
  });
});

// The code without its comments, which say what the code leaves out.
function strip(text: string) {
  return text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

describe("no motion library", () => {
  test("neither file imports motion, the image fade and the parting are CSS", () => {
    for (const source of [avatarSource, cardSource]) {
      expect(source).not.toMatch(/from "motion|from "framer/);
    }
  });

  test("Card imports no behavior library at all", () => {
    expect(cardSource).not.toMatch(/@ui-sdk/);
    expect(cardSource).not.toMatch(/@radix-ui|@base-ui/);
    expect(strip(cardSource)).not.toMatch(/asChild/);
  });
});

describe("Card on the server", () => {
  test("is a div with a default size and variant, and every part is optional", () => {
    const html = server(<Card />);
    expect(html).toMatch(/^<div /);
    expect(html).toContain('data-slot="card"');
    expect(html).toContain('data-size="default"');
    expect(html).toContain('data-variant="soft"');
    expect(html).not.toContain("data-interactive");
    expect(html).not.toContain("data-selected");
  });

  test("the parts have their slots", () => {
    const html = server(
      <Card>
        <CardHeader>
          <CardTitle>T</CardTitle>
          <CardDescription>D</CardDescription>
          <CardAction>A</CardAction>
        </CardHeader>
        <CardContent>C</CardContent>
        <CardFooter>F</CardFooter>
      </Card>,
    );
    for (const slot of [
      "card-header",
      "card-title",
      "card-description",
      "card-action",
      "card-content",
      "card-footer",
    ]) {
      expect(html).toContain(`data-slot="${slot}"`);
    }
    expect(server(<Card>Text</Card>)).toContain(">Text<");
  });

  test("the spacing is one property, set by the size", () => {
    expect(server(<Card />)).toContain("[--ok-card-spacing:var(--ok-space-inset-lg)]");
    const small = server(<Card size="sm" />);
    expect(small).toContain("[--ok-card-spacing:var(--ok-space-inset-md)]");
    expect(small).toContain('data-size="sm"');
    expect(server(<Card />)).toContain("gap-(--ok-card-spacing)");
    expect(server(<CardContent />)).toContain("px-(--ok-card-spacing)");
    expect(server(<CardHeader />)).toContain("px-(--ok-card-spacing)");
    expect(server(<CardFooter />)).toContain("px-(--ok-card-spacing)");
  });

  test("the radius is the surface token, and a className radius replaces it", () => {
    expect(server(<Card />)).toContain("[--ok-card-radius:var(--ok-radius-surface-lg)]");
    expect(server(<Card />)).toContain("rounded-(--ok-card-radius)");
    const own = server(<Card className="rounded-sm" />);
    expect(own).toContain("rounded-sm");
    expect(own).not.toContain("rounded-(--ok-card-radius)");
    // The footer band that reaches the edge repeats the card's corners.
    expect(server(<CardFooter />)).toContain("last:rounded-b-(--ok-card-radius)");
  });

  test("the muted variant is a quiet fill, one step, with no edge and no shadow", () => {
    const html = server(<Card variant="muted" />);
    expect(html).toContain('data-variant="muted"');
    expect(html).toContain("bg-(--ok-fill-1)");
    expect(html).not.toMatch(/(^|[ "])border([ "]|$)|border-transparent|shadow-md/);
  });

  test("the footer is a band of the first fill step that reaches the edge, with no line", () => {
    const html = server(<CardFooter />);
    expect(html).toContain("bg-(--ok-fill-1)");
    expect(html).toContain("group-data-[variant=bare]/card:bg-transparent");
    expect(html).not.toMatch(/-mx-px|-mb-px|bg-muted|border(?!-t)/);
  });

  test("interactive: a wash on hover and a deeper one on press, from the surface scale, never focusable", () => {
    const html = server(<Card interactive />);
    expect(server(<Card />)).not.toContain("ok-hover");
    expect(html).toContain("data-interactive");
    expect(html).toContain("ok-press");
    expect(html).toContain("ok-hover");
    expect(html).toContain("[--ok-hover-overlay:var(--ok-hover-quiet)]");
    expect(html).toContain("[--ok-press-overlay:var(--ok-press-quiet)]");
    expect(html).toContain("[--ok-press-scale:var(--ok-press-scale-surface)]");
    // A raised surface is `shadow-md` and nothing else: it does not rise to a deeper rung.
    expect(html).not.toMatch(/hover:shadow|hover:border-|shadow-(lg|xl)/);
    expect(html).toContain("has-focus-visible:outline-solid");
    expect(html).toContain("duration-(--ok-dur-hover)");
    expect(html).toContain("motion-reduce:transition-none");
    expect(html).not.toContain("tabindex");
    expect(html).not.toContain("role=");
    // Without it the card does nothing under the pointer.
    const plain = server(<Card />);
    expect(plain).not.toContain("ok-press");
    expect(plain).not.toContain("hover:");
    expect(plain).not.toContain("has-focus-visible");
  });

  test("selected is visual only: the ring and a tint, and no ARIA", () => {
    const html = server(<Card selected />);
    expect(html).toContain("data-selected");
    expect(html).toContain("ring-2 ring-primary");
    expect(html).not.toContain("border-primary");
    expect(html).not.toMatch(/aria-|role=/);
    expect(server(<Card selected={false} />)).not.toContain("ring-primary");
  });

  test("selected auto follows the data-checked of the control inside", () => {
    const html = server(<Card selected="auto" />);
    expect(html).toContain("has-data-checked:ring-2");
    expect(html).toContain("has-data-checked:ring-primary");
    expect(html).not.toContain("border-primary");
    expect(html).not.toContain("data-selected");
  });

  test("the title is a div, or a heading from h2 to h4", () => {
    expect(server(<CardTitle>T</CardTitle>)).toMatch(/^<div /);
    for (const level of ["h2", "h3", "h4"] as const) {
      expect(server(<CardTitle as={level}>T</CardTitle>)).toMatch(new RegExp(`^<${level} `));
    }
    // `as` is not passed down to the element.
    expect(server(<CardTitle as="h2">T</CardTitle>)).not.toContain(' as="');
  });

  test("the action sits in the second column of the header, written with the flow of the page", () => {
    expect(server(<CardHeader />)).toContain("has-data-[slot=card-action]:grid-cols-[1fr_auto]");
    const action = server(<CardAction />);
    expect(action).toContain("col-start-2");
    expect(action).toContain("justify-self-end");
  });

  test("the footer is a row in the direction of the page", () => {
    const html = server(<CardFooter />);
    expect(html).toContain("flex");
    expect(html).toContain("items-center");
  });

  test("cardTargetClass stretches a pseudo-element over the card", () => {
    expect(cardTargetClass).toBe("after:absolute after:inset-0");
    expect(server(<Card />)).toContain("relative");
  });

  test("a ring on an avatar badge is the color of the card", () => {
    expect(server(<Card />)).toContain("[--ok-avatar-ring:var(--card)]");
  });
});

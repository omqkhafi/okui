// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Icon, SourceIcon } from "../../registry/okui/components/icon";
import { Segmented, SegmentedItem } from "../../registry/okui/components/segmented";
import { ArrowLeftIcon } from "@/lib/okui/icons/arrow-left";
import { ArrowRightIcon } from "@/lib/okui/icons/arrow-right";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { HomeIcon } from "@/lib/okui/icons/home";
import { PlayIcon } from "@/lib/okui/icons/play";
import { ReplyIcon } from "@/lib/okui/icons/reply";
import { SearchIcon } from "@/lib/okui/icons/search";
import { SendIcon } from "@/lib/okui/icons/send";
import { SkipForwardIcon } from "@/lib/okui/icons/skip-forward";
import { UndoIcon } from "@/lib/okui/icons/undo";
import {
  ICON_VARIANTS,
  toSvg,
  type IconData,
  type IconDrawing,
  type IconPart,
  type IconStroke,
  type IconVariant,
} from "../../registry/okui/lib/icon-render";
import { root } from "./helpers/files";
import { PartsAiSearchIcon, PartsLinkIcon } from "./helpers/parts-icons";

const html = renderToStaticMarkup;
/** The opening tag of the outermost svg. */
const tag = (markup: string) => markup.slice(0, markup.indexOf(">") + 1);
const count = (markup: string, part: string) => markup.split(part).length - 1;
/** A drawing of parts, or of a redrawn icon the sketch. */
const parts = (drawing: IconDrawing) => {
  if (!Array.isArray(drawing)) throw new Error("expected a drawing of parts");
  return drawing as readonly IconPart[];
};

describe("Icon with OKUI data", () => {
  test("is aria-hidden when it has no label", () => {
    const markup = tag(html(<Icon icon={SearchIcon} />));
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('focusable="false"');
    expect(markup).not.toContain("aria-label");
    expect(markup).not.toContain("role=");
  });

  test("exposes an image with a name, and drops aria-hidden, when aria-label is given", () => {
    const markup = tag(html(<Icon icon={SearchIcon} aria-label="Search" />));
    expect(markup).toContain('aria-label="Search"');
    expect(markup).toContain('role="img"');
    expect(markup).not.toContain("aria-hidden");
  });

  test("mirrors exactly the icons whose data says they point along the reading direction", () => {
    for (const icon of [ArrowRightIcon, ChevronLeftIcon, UndoIcon, SendIcon, ReplyIcon]) {
      expect(icon.rtl).toBe("mirror");
      expect(tag(html(<Icon icon={icon} />))).toContain('data-ok-mirror="true"');
    }
    for (const icon of [
      SearchIcon,
      CheckIcon,
      ClockIcon,
      PlayIcon,
      SkipForwardIcon,
      ArrowUpIcon,
      ChevronDownIcon,
    ]) {
      expect(tag(html(<Icon icon={icon} />))).not.toContain("data-ok-mirror");
    }
  });

  test('flip="never" opts a mirrored icon out, and "always" mirrors any icon', () => {
    expect(tag(html(<Icon icon={ArrowRightIcon} flip="never" />))).not.toContain("data-ok-mirror");
    expect(tag(html(<Icon icon={SearchIcon} flip="always" />))).toContain('data-ok-mirror="true"');
  });

  test("mirroring is a data attribute, never a physical class", () => {
    const markup = tag(html(<Icon icon={ArrowRightIcon} className="size-4" />));
    expect(markup).toContain('class="size-4"');
    expect(markup).not.toMatch(/scale-x|rtl:|-scale/);
  });

  test("size and color pass through", () => {
    const markup = tag(html(<Icon icon={SearchIcon} size={32} color="red" />));
    expect(markup).toContain('width="32"');
    expect(markup).toContain('height="32"');
    expect(markup).toContain('color="red"');
    expect(tag(html(<Icon icon={SearchIcon} />))).toContain('width="20"');
  });

  test("default stroke comes from the token; an explicit strokeWidth overrides it locally", () => {
    expect(tag(html(<Icon icon={SearchIcon} />))).not.toContain("--ok-icon-stroke");
    expect(tag(html(<Icon icon={SearchIcon} strokeWidth={2} />))).toContain("--ok-icon-stroke:2");
    expect(tag(html(<Icon icon={SearchIcon} />))).toContain('data-ok-icon=""');
  });

  test("every width in the markup is a multiple of the token", () => {
    const markup = html(<Icon icon={PartsLinkIcon} variant="solid" />);
    expect(markup).toContain("stroke-width:calc(var(--ok-icon-stroke,1.5) * 1.5px)");
    expect(markup).not.toContain('stroke-width="2.25"');
  });

  test("absoluteStrokeWidth scales the stroke against the size, lines and root alike", () => {
    const markup = html(
      <Icon icon={PartsLinkIcon} variant="solid" size={48} absoluteStrokeWidth />,
    );
    expect(tag(markup)).toContain("stroke-width:calc(var(--ok-icon-stroke,1.5) * 0.5px)");
    expect(markup).toContain("stroke-width:calc(var(--ok-icon-stroke,1.5) * 0.75px)");
  });

  test("without family both shaped drawings are there, and the shape properties show one", () => {
    const markup = html(<Icon icon={PartsLinkIcon} />);
    expect(count(markup, "<g ")).toBe(2);
    expect(markup).toContain(
      '<g stroke-linecap="round" stroke-linejoin="round" style="display:var(--ok-icon-rounded,inline)">',
    );
    expect(markup).toContain(
      '<g stroke-linecap="square" stroke-linejoin="miter" style="display:var(--ok-icon-sharp,none)">',
    );
  });

  test("with family only that drawing is in the markup", () => {
    for (const family of ["rounded", "sharp"] as const) {
      const markup = html(<Icon icon={PartsLinkIcon} family={family} />);
      expect(markup).not.toContain("<g ");
      expect(markup).toContain(parts(PartsLinkIcon.families[family])[0]!.layers[0]!.d);
      expect(tag(markup)).toContain(`stroke-linecap="${family === "sharp" ? "square" : "round"}"`);
    }
  });

  const draw = (icon: IconData, variant: IconVariant) =>
    html(<Icon icon={icon} variant={variant} family="rounded" />);

  test("a body icon fills its shape in duotone, solid and bulk", () => {
    expect(draw(PartsAiSearchIcon, "stroke")).not.toContain('fill="currentColor"');
    expect(draw(PartsAiSearchIcon, "twotone")).toContain("var(--ok-icon-secondary-opacity,0.4)");
    expect(draw(PartsAiSearchIcon, "duotone")).toContain("var(--ok-icon-secondary-opacity,0.28)");
    expect(draw(PartsAiSearchIcon, "solid")).toContain("<mask ");
    expect(draw(PartsAiSearchIcon, "bulk")).toContain('fill="currentColor"');
  });

  test("a line-only icon is drawn heavier in solid and bulk, never filled", () => {
    expect(draw(PartsLinkIcon, "duotone")).toBe(draw(PartsLinkIcon, "twotone"));
    for (const variant of ["solid", "bulk"] as const) {
      expect(draw(PartsLinkIcon, variant)).toContain("* 1.5px)");
      expect(draw(PartsLinkIcon, variant)).not.toContain('fill="currentColor"');
    }
  });

  test("a badge cuts the fills of its body, and lines end before it instead", () => {
    for (const variant of ["duotone", "solid", "bulk"] as const) {
      const markup = draw(PartsAiSearchIcon, variant);
      expect(markup).toMatch(/<circle cx="18\.5" cy="5\.5" r="5\.85"/);
      expect(markup).toContain('<g mask="url(#');
    }
    const [body] = parts(PartsAiSearchIcon.families.rounded);
    const shortened = body!.layers.find((layer) => layer.line !== undefined)!;
    for (const variant of ["stroke", "twotone"] as const) {
      const markup = draw(PartsAiSearchIcon, variant);
      expect(markup).not.toContain("<mask ");
      expect(markup).toContain(shortened.line!);
      expect(markup).not.toContain(shortened.d);
    }
  });

  test("the cut follows strokeWidth only when it is a prop", () => {
    const icon = <Icon icon={PartsAiSearchIcon} family="rounded" variant="bulk" />;
    expect(
      html(<Icon icon={PartsAiSearchIcon} family="rounded" variant="bulk" strokeWidth={2.5} />),
    ).toContain('r="6.35"');
    expect(
      html(<div style={{ "--ok-icon-stroke": 2.5 } as React.CSSProperties}>{icon}</div>),
    ).toContain('r="5.85"');
  });

  test("mask ids are unique in a page and the same on every render", () => {
    const page = (
      <>
        <Icon icon={PartsAiSearchIcon} variant="bulk" />
        <Icon icon={PartsAiSearchIcon} variant="bulk" />
      </>
    );
    const markup = html(page);
    const ids = [...markup.matchAll(/<mask id="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.length).toBe(4);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(markup).toContain(`url(#${id})`);
    expect(html(page)).toBe(markup);
  });

  test("secondaryColor replaces the secondary tone through its two properties", () => {
    const markup = tag(html(<Icon icon={HomeIcon} variant="bulk" secondaryColor="red" />));
    expect(markup).toContain("--ok-icon-secondary:red");
    expect(markup).toContain("--ok-icon-secondary-opacity:1");
    expect(html(<Icon icon={HomeIcon} variant="bulk" />)).toContain(
      "color:var(--ok-icon-secondary,currentColor)",
    );
  });
});

describe("Icon with a redrawn sketch", () => {
  const draw = (icon: IconData, variant: IconVariant) =>
    html(<Icon icon={icon} variant={variant} family="rounded" />);

  test("ends its sharp lines butt, in a page and in a file", () => {
    expect(html(<Icon icon={HomeIcon} />)).toContain(
      '<g stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" style="display:var(--ok-icon-sharp,none)">',
    );
    expect(tag(html(<Icon icon={HomeIcon} family="sharp" />))).toContain('stroke-linecap="butt"');
    expect(toSvg(HomeIcon, "sharp", "stroke")).toContain('stroke-miterlimit="4"');
    expect(toSvg(HomeIcon, "rounded", "stroke")).not.toContain("miterlimit");
  });

  test("keeps a dot round with one line cap, also inside a badge of a sharp icon", () => {
    const layers: IconStroke[] = [
      { d: "M4 2.5h16v19H4Z", role: "shape" },
      { d: "M6 9.6L6.01 9.6", role: "out", dot: true, halo: true },
    ];
    const icon: IconData = {
      name: "dot-badge",
      families: { rounded: { layers }, sharp: { layers } },
    };
    for (const variant of ICON_VARIANTS) {
      const svg = toSvg(icon, "sharp", variant);
      for (const [element] of svg.matchAll(/<path [^>]*>/g))
        expect(count(element, "stroke-linecap=")).toBeLessThanOrEqual(1);
    }
    expect(toSvg(icon, "sharp", "solid")).toContain('stroke-linecap="round"');
  });

  test("puts the gap of an off line on its other side when the line is anti", () => {
    const gap = (anti: boolean) => {
      const layers: IconStroke[] = [
        { d: "M5 5h14v14H5Z", role: "shape" },
        { d: "M22 2L2 22", role: "out", slash: true, anti },
      ];
      const icon: IconData = { name: "off", families: { rounded: { layers }, sharp: { layers } } };
      return toSvg(icon, "rounded", "solid").match(/<g transform="translate\(([^)]+)\)"/)![1]!;
    };
    const [x, y] = gap(false).split(" ");
    expect(y).toBe(`-${x}`);
    expect(gap(true)).toBe(`-${x} -${x}`);
  });

  test("fills at the secondary tone in duotone", () => {
    expect(draw(HomeIcon, "stroke")).not.toContain('fill="currentColor"');
    expect(draw(HomeIcon, "duotone")).toContain("var(--ok-icon-secondary-opacity,0.4)");
    expect(draw(HomeIcon, "solid")).toContain('fill="currentColor"');
  });

  test("draws its heavy lines as a multiple of the token", () => {
    expect(draw(ArrowLeftIcon, "solid")).toContain(
      "stroke-width:calc(var(--ok-icon-stroke,1.5) * 1.333px)",
    );
    const big = html(
      <Icon icon={ArrowLeftIcon} variant="solid" size={48} absoluteStrokeWidth family="sharp" />,
    );
    expect(big).toContain("stroke-width:calc(var(--ok-icon-stroke,1.5) * 0.667px)");
  });

  test("mask ids are unique in a page", () => {
    const markup = html(
      <>
        <Icon icon={HomeIcon} variant="solid" />
        <Icon icon={HomeIcon} variant="solid" />
      </>,
    );
    const ids = [...markup.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// Plain stand-ins for what another library renders.
const stroked = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 12h16" />
  </svg>
);
const filled = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M4 4h16v16H4z" />
  </svg>
);
function Deaf() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16">
      <path d="M2 2h12v12H2z" />
    </svg>
  );
}

describe("Icon with an element of your own", () => {
  test("draws it inside an svg that has the size, the color and the name", () => {
    const markup = html(
      <Icon size={32} color="red" className="size-4" aria-label="Find">
        {stroked}
      </Icon>,
    );
    const box = tag(markup);
    for (const part of [
      'width="32"',
      'height="32"',
      'color="red"',
      'class="size-4"',
      'data-ok-icon=""',
      'data-ok-element=""',
      'aria-label="Find"',
      'role="img"',
      'fill="currentColor"',
    ])
      expect(box).toContain(part);
    expect(box).not.toContain("aria-hidden");
    expect(box).not.toContain("viewBox");
    expect(markup).toContain('<path d="M4 12h16"></path>');
  });

  test("fills the box with the element", () => {
    expect(html(<Icon>{stroked}</Icon>)).toContain('width="100%" height="100%"');
    // One that drops what it is given keeps its own size in the markup; foundation.css stretches it.
    expect(html(<Icon>{<Deaf />}</Icon>)).toContain('width="16"');
  });

  test("is hidden without a label and never mirrors on its own", () => {
    const box = tag(html(<Icon>{stroked}</Icon>));
    expect(box).toContain('aria-hidden="true"');
    expect(box).toContain('width="20"');
    expect(box).not.toContain("data-ok-mirror");
    expect(tag(html(<Icon flip="always">{stroked}</Icon>))).toContain('data-ok-mirror="true"');
  });

  test("takes strokeWidth as the token and never adds a stroke of its own", () => {
    const box = tag(html(<Icon strokeWidth={2.5}>{filled}</Icon>));
    expect(box).toContain("--ok-icon-stroke:2.5");
    expect(box).not.toContain(" stroke=");
    expect(box).not.toContain("stroke-width=");
  });

  test("foundation.css stretches the element and hands it a width, never a stroke color", async () => {
    const css = await Bun.file(`${root}/registry/okui/styles/foundation.css`).text();
    const rules = css.match(/\[data-ok-element\][^{}]*\{[^}]*\}/g)!.join("\n");
    expect(rules).toContain("width: 100% !important");
    expect(rules).toContain("stroke-width: var(--ok-icon-stroke)");
    expect(rules).not.toMatch(/\sstroke:/);
  });

  test("a component's icon prop draws either kind", () => {
    const markup = html(
      <Segmented aria-label="View" defaultValue="a">
        <SegmentedItem value="a" icon={SearchIcon} aria-label="Data" />
        <SegmentedItem value="b" icon={stroked} aria-label="Element" />
      </Segmented>,
    );
    expect(count(markup, 'data-ok-icon=""')).toBe(2);
    expect(count(markup, 'data-ok-element=""')).toBe(1);
    expect(html(<SourceIcon source={<Deaf />} size={14} />)).toContain('width="14"');
  });

  test("the two forms cannot be mixed", () => {
    const wrong = [
      // @ts-expect-error an element takes no variant
      <Icon key="1" variant="solid">
        {stroked}
      </Icon>,
      // @ts-expect-error nor a family
      <Icon key="2" family="sharp">
        {stroked}
      </Icon>,
      // @ts-expect-error nor a second color
      <Icon key="3" secondaryColor="red">
        {stroked}
      </Icon>,
      // @ts-expect-error nor an absolute stroke
      <Icon key="4" absoluteStrokeWidth>
        {stroked}
      </Icon>,
      // @ts-expect-error data and an element at once
      <Icon key="5" icon={SearchIcon}>
        {stroked}
      </Icon>,
    ];
    expect(wrong).toHaveLength(5);
  });
});

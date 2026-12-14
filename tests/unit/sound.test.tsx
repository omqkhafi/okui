// SPDX-License-Identifier: Apache-2.0
import { afterEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { SOUND_GROUPS, SOUND_LABELS } from "../../app/_lib/sound-labels";
import {
  FEEDBACK_EVENTS,
  FeedbackProvider,
  useActionFeedback,
  useSelectFeedback,
  useToggleFeedback,
  type FeedbackEvent,
} from "../../registry/okui/lib/feedback";
import {
  DEFAULT_SOUND_MAP,
  SoundProvider,
  soundFor,
  useSound,
  useSoundSettings,
} from "../../registry/okui/lib/sound";
import {
  MATERIALS,
  configureSound,
  defineSound,
  getAudioContext,
  getSoundSettings,
  prepareSound,
  type Sound,
} from "../../registry/okui/lib/sound-engine";
import { SOUND_NAMES, sounds } from "../../registry/okui/lib/sounds";
import { root } from "./helpers/files";

const read = (path: string) => readFileSync(join(root, path), "utf8");
const registry: {
  items: { name: string; registryDependencies?: string[]; files?: { target: string }[] }[];
} = JSON.parse(read("registry.json"));
const item = registry.items.find((entry) => entry.name === "sounds");

// ---- a context that records what it is asked to make ---------------------------------------

class Param {
  calls: string[] = [];
  value = 0;
  setValueAtTime = (value: number, time: number) => (this.calls.push(`set ${value} ${time}`), this);
  linearRampToValueAtTime = (value: number) => (this.calls.push(`linear ${value}`), this);
  exponentialRampToValueAtTime = (value: number) => (this.calls.push(`exp ${value}`), this);
}

class Node {
  connected: Node[] = [];
  connect(next: Node) {
    this.connected.push(next);
    return next;
  }
}

class FakeContext {
  static made = 0;
  sampleRate = 48000;
  currentTime = 10;
  state: "running" | "suspended" = "running";
  resumed = 0;
  oscillators = 0;
  sources = 0;
  destination = new Node();
  constructor() {
    FakeContext.made++;
  }
  resume() {
    this.resumed++;
    return Promise.resolve();
  }
  createGain() {
    return Object.assign(new Node(), { gain: new Param() });
  }
  createOscillator() {
    this.oscillators++;
    return Object.assign(new Node(), {
      type: "sine",
      frequency: new Param(),
      start() {},
      stop() {},
    });
  }
  createBufferSource() {
    this.sources++;
    return Object.assign(new Node(), { buffer: null, start() {}, stop() {} });
  }
  createBiquadFilter() {
    return Object.assign(new Node(), { type: "", Q: new Param(), frequency: new Param() });
  }
  createConvolver() {
    return Object.assign(new Node(), { buffer: null });
  }
  createBuffer(channels: number, length: number) {
    const data = new Float32Array(length);
    return { numberOfChannels: channels, length, getChannelData: () => data };
  }
}

const globals = globalThis as unknown as Record<string, unknown>;
const saved: Record<string, PropertyDescriptor | undefined> = {};
function stub(name: string, value: unknown) {
  if (!(name in saved)) saved[name] = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}
afterEach(() => {
  for (const [name, descriptor] of Object.entries(saved)) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete globals[name];
    delete saved[name];
  }
  configureSound({ enabled: true, volume: 1 });
});

describe("the library", () => {
  test("has 49 sounds, and each has a name, a group and a short length", () => {
    expect(SOUND_NAMES).toHaveLength(49);
    for (const name of SOUND_NAMES) {
      expect(sounds[name].duration).toBeGreaterThan(0);
      expect(sounds[name].duration).toBeLessThanOrEqual(0.6);
      expect(typeof sounds[name].play).toBe("function");
    }
  });

  test("the page names every sound once, in both languages, in exactly one group", () => {
    const grouped = SOUND_GROUPS.flatMap((group) => group.sounds);
    expect([...grouped].sort()).toEqual([...SOUND_NAMES].sort());
    expect(Object.keys(SOUND_LABELS).sort()).toEqual([...SOUND_NAMES].sort());
    for (const name of SOUND_NAMES) {
      const { name: names, use } = SOUND_LABELS[name];
      for (const text of [...names, ...use]) expect(text.trim().length).toBeGreaterThan(0);
      expect(names[1]).toMatch(/[؀-ۿ]/);
      expect(use[1]).toMatch(/[؀-ۿ]/);
      expect(names[0]).not.toMatch(/[؀-ۿ]/);
    }
  });

  test("every default of the provider is a sound of the library", () => {
    const flat = Object.values(DEFAULT_SOUND_MAP).flatMap((choice) =>
      typeof choice === "string" ? [choice] : Object.values(choice),
    );
    for (const name of flat) expect(SOUND_NAMES).toContain(name as never);
    expect(Object.keys(DEFAULT_SOUND_MAP).sort()).toEqual([...FEEDBACK_EVENTS].sort());
  });

  test("every sound renders on a context without throwing, and uses voices", () => {
    for (const name of SOUND_NAMES) {
      const context = new FakeContext();
      const destination = new Node();
      expect(() =>
        sounds[name].render({
          context: context as unknown as BaseAudioContext,
          destination: destination as unknown as AudioNode,
          when: 1,
          volume: 1,
          pitch: 1,
        }),
      ).not.toThrow();
      expect(context.oscillators + context.sources).toBeGreaterThan(0);
    }
  });

  test("a partial above the ceiling of the speaker is left out", () => {
    const context = new FakeContext();
    context.sampleRate = 8000;
    const sound = defineSound({
      duration: 0.1,
      room: 0,
      build: (voice) => voice.strike({ freq: 2000, material: "metal", decay: 0.05, gain: 0.5 }),
    });
    sound.render({
      context: context as unknown as BaseAudioContext,
      destination: new Node() as unknown as AudioNode,
      when: 0,
      volume: 1,
      pitch: 1,
    });
    // 8 kHz gives a ceiling of 3.6 kHz: only the fundamental and the 1.38 ratio fit, and 2000 * 2.76 does not.
    expect(context.oscillators).toBe(1);
    expect(MATERIALS.metal.partials.length).toBeGreaterThan(1);
  });
});

describe("playing", () => {
  test("does nothing on the server", () => {
    expect(typeof window).toBe("undefined");
    expect(getAudioContext()).toBeNull();
    expect(() => sounds.tap.play()).not.toThrow();
  });

  test("makes no context before the person has used the page, then plays", () => {
    FakeContext.made = 0;
    const navigator = { userActivation: { hasBeenActive: false } };
    stub("window", { AudioContext: FakeContext });
    stub("navigator", navigator);
    sounds.tap.play();
    expect(FakeContext.made).toBe(0);

    navigator.userActivation.hasBeenActive = true;
    expect(getAudioContext()).toBeInstanceOf(FakeContext);
    expect(FakeContext.made).toBe(1);
    // One context for every sound.
    expect(getAudioContext()).toBe(getAudioContext());
    expect(FakeContext.made).toBe(1);
  });

  test("drops a sound while the context cannot run, and asks it to resume", () => {
    stub("window", { AudioContext: FakeContext });
    stub("navigator", { userActivation: { hasBeenActive: true } });
    const context = getAudioContext() as unknown as FakeContext;
    context.state = "suspended";
    const before = context.oscillators + context.sources;
    sounds.pop.play();
    expect(context.oscillators + context.sources).toBe(before);
    expect(context.resumed).toBeGreaterThan(0);
    context.state = "running";
  });

  test("plays, and keeps a repeat inside 30 ms from stacking", () => {
    stub("window", { AudioContext: FakeContext });
    stub("navigator", { userActivation: { hasBeenActive: true } });
    const context = getAudioContext() as unknown as FakeContext;
    context.currentTime = 100;
    const count = () => context.oscillators + context.sources;
    const before = count();
    sounds.snap.play();
    const once = count();
    expect(once).toBeGreaterThan(before);
    context.currentTime = 100.01;
    sounds.snap.play();
    expect(count()).toBe(once);
    context.currentTime = 100.2;
    sounds.snap.play();
    expect(count()).toBeGreaterThan(once);
  });

  test("is silent while off or at zero volume, and a volume of 0 on the call is silent", () => {
    stub("window", { AudioContext: FakeContext });
    stub("navigator", { userActivation: { hasBeenActive: true } });
    const context = getAudioContext() as unknown as FakeContext;
    context.currentTime = 200;
    const count = () => context.oscillators + context.sources;
    const before = count();

    configureSound({ enabled: false });
    expect(getAudioContext()).toBeNull();
    sounds.bell.play();
    configureSound({ enabled: true, volume: 0 });
    sounds.bell.play();
    configureSound({ enabled: true, volume: 1 });
    sounds.bell.play({ volume: 0 });
    expect(count()).toBe(before);

    sounds.bell.play();
    expect(count()).toBeGreaterThan(before);
  });

  test("prepareSound warms the context on the first gesture and then lets go", () => {
    FakeContext.made = 0;
    const listeners = new Map<string, () => void>();
    stub("window", {
      AudioContext: FakeContext,
      addEventListener: (name: string, handler: () => void) => listeners.set(name, handler),
      removeEventListener: (name: string, handler: () => void) => {
        if (listeners.get(name) === handler) listeners.delete(name);
      },
    });
    stub("navigator", { userActivation: { hasBeenActive: true } });
    const before = FakeContext.made;
    prepareSound();
    expect([...listeners.keys()].sort()).toEqual(["keydown", "pointerdown", "touchend"]);
    listeners.get("pointerdown")?.();
    expect(listeners.size).toBe(0);
    // The context of the earlier tests is reused, so none is made twice.
    expect(FakeContext.made - before).toBeLessThanOrEqual(1);
  });

  test("clamps the page volume and reports the settings", () => {
    configureSound({ volume: 4 });
    expect(getSoundSettings().volume).toBe(1);
    configureSound({ volume: -1 });
    expect(getSoundSettings().volume).toBe(0);
  });
});

describe("what a feedback event plays", () => {
  const pointer = { source: "pointer" } as const;
  const play = (event: FeedbackEvent, map = {}, detail: Parameters<typeof soundFor>[2] = pointer) =>
    soundFor({ ...DEFAULT_SOUND_MAP, ...map }, event, detail);

  test("the defaults", () => {
    expect(play("press")).toBe(sounds.tap);
    expect(play("select")).toBe(sounds.select);
    expect(play("drag")).toBe(sounds.tick);
    expect(play("open")).toBe(sounds.open);
    expect(play("close")).toBe(sounds.close);
    expect(play("success")).toBe(sounds.success);
    expect(play("error")).toBe(sounds.error);
    expect(play("warning")).toBe(sounds.warning);
    expect(play("notify")).toBe(sounds.notify);
    expect(play("dismiss")).toBe(sounds.dismiss);
  });

  test("a toggle plays on or off by the state it moved to", () => {
    expect(play("toggle", {}, { source: "pointer", on: true })).toBe(sounds.toggleOn);
    expect(play("toggle", {}, { source: "keyboard", on: false })).toBe(sounds.toggleOff);
  });

  test("a map replaces a sound, a pair or silences an event", () => {
    expect(play("press", { press: "pop" })).toBe(sounds.pop);
    expect(play("press", { press: false })).toBeUndefined();
    const own: Sound = defineSound({ duration: 0.1, build: () => {} });
    expect(play("success", { success: own })).toBe(own);
    const pair = { toggle: { on: "coin", off: "drop" } } as const;
    expect(play("toggle", pair, { source: "pointer", on: true })).toBe(sounds.coin);
    expect(play("toggle", pair, { source: "pointer", on: false })).toBe(sounds.drop);
    expect(play("toggle", { toggle: "tick" }, { source: "pointer", on: false })).toBe(sounds.tick);
    expect(play("toggle", { toggle: false }, { source: "pointer", on: true })).toBeUndefined();
  });

  test("an agent gets no sound, and the page itself does", () => {
    expect(play("press", {}, { source: "agent" })).toBeUndefined();
    expect(play("success", {}, { source: "agent" })).toBeUndefined();
    expect(play("notify", {}, { source: "system" })).toBe(sounds.notify);
  });
});

describe("the provider on the server", () => {
  test("renders its children, and a hook outside it is a no-op", () => {
    let settings: ReturnType<typeof useSoundSettings> | undefined;
    let play: (() => void) | undefined;
    function Probe() {
      settings = useSoundSettings();
      play = useSound("tap");
      return <span>ok</span>;
    }
    expect(renderToStaticMarkup(<Probe />)).toBe("<span>ok</span>");
    expect(settings).toEqual({ enabled: false, volume: 1 });
    expect(() => play?.()).not.toThrow();

    const html = renderToStaticMarkup(
      <SoundProvider volume={0.5}>
        <Probe />
      </SoundProvider>,
    );
    expect(html).toBe("<span>ok</span>");
    expect(settings).toEqual({ enabled: true, volume: 0.5 });
  });

  test("is off when asked, and the volume is clamped", () => {
    let settings: ReturnType<typeof useSoundSettings> | undefined;
    function Probe() {
      settings = useSoundSettings();
      return null;
    }
    renderToStaticMarkup(
      <SoundProvider enabled={false} volume={3}>
        <Probe />
      </SoundProvider>,
    );
    expect(settings).toEqual({ enabled: false, volume: 1 });
  });
});

describe("the item", () => {
  test("installs the engine, the sounds and the provider under lib/okui, on the feedback seam", () => {
    expect(item?.registryDependencies).toEqual(["@okui/feedback"]);
    expect(item?.files?.map((file) => file.target)).toEqual([
      "lib/okui/sound-engine.ts",
      "lib/okui/sounds.ts",
      "lib/okui/sound.tsx",
    ]);
  });

  test("the feedback seam itself carries no audio", () => {
    expect(read("registry/okui/lib/feedback.tsx")).not.toMatch(/AudioContext|new Audio\(/);
  });

  test("the adapted files keep the upstream notice, and NOTICE names the source", () => {
    for (const file of ["sound-engine.ts", "sounds.ts"]) {
      const source = read(`registry/okui/lib/${file}`);
      expect(source).toContain("Copyright (c) 2026 Saurabh Chauhan");
      expect(source).toContain("Permission is hereby granted, free of charge");
      expect(source).toContain("THE SOFTWARE IS PROVIDED");
    }
    const notice = read("NOTICE");
    expect(notice).toContain("beUI");
    expect(notice).toContain("MIT");
    expect(notice).toContain("Saurabh Chauhan");
  });

  test("no audio file is shipped", () => {
    const files = registry.items.flatMap((entry) => entry.files ?? []).map((file) => file.target);
    expect(files.filter((target) => /\.(mp3|wav|ogg|webm|m4a|aac|flac)$/.test(target))).toEqual([]);
  });

  test("the provider never makes sound by itself on the server or before a gesture", () => {
    const engine = read("registry/okui/lib/sound-engine.ts");
    expect(engine).toContain('typeof window === "undefined"');
    expect(engine).toContain("userActivation");
    expect(engine).toContain('live.state !== "running"');
    expect(read("registry/okui/lib/sound.tsx")).toContain("muteOnReducedMotion");
  });
});

describe("components report to the feedback seam", () => {
  const code = (path: string) => read(`registry/okui/components/${path}`);

  test("dialog, drawer and popover report an open and a close that a person makes", () => {
    for (const name of ["dialog", "drawer", "popover"]) {
      expect(code(`${name}.tsx`)).toContain("useOpenFeedback");
    }
    // A hover card is not answered with a sound.
    expect(code("popover.tsx")).toContain("A hover card does not");
  });

  test("toast, undo toast, alert and countdown report as the page, once", () => {
    expect(code("toast.tsx")).toContain('{ source: "system" }');
    expect(code("undo-toast.tsx")).toContain('{ source: "system" }');
    expect(code("countdown.tsx")).toContain('emit("notify", { source: "system" })');
    const alert = code("alert.tsx");
    expect(alert).toContain("sound = false");
    expect(alert).toContain("announced.current");
  });

  test("slider reports a step a person moves, not a controller or a restored value", () => {
    const slider = code("slider.tsx");
    expect(slider).toContain('emit("select", { source })');
    expect(slider).toContain("!details.canceled");
  });

  test("slider and countdown install the feedback seam", () => {
    for (const name of ["slider", "countdown"]) {
      expect(registry.items.find((entry) => entry.name === name)?.registryDependencies).toContain(
        "@okui/feedback",
      );
    }
  });
});

describe("the choices a person makes in lists, menus and fields are answered", () => {
  const code = (path: string) => read(`registry/okui/components/${path}`);

  // Runs a hook under a provider that records the events it gets.
  function run<T>(use: () => T): { value: T; events: [FeedbackEvent, unknown][] } {
    const events: [FeedbackEvent, unknown][] = [];
    const handlers = Object.fromEntries(
      FEEDBACK_EVENTS.map((event) => [event, (detail: unknown) => events.push([event, detail])]),
    );
    let value!: T;
    function Probe() {
      value = use();
      return null;
    }
    renderToStaticMarkup(
      <FeedbackProvider handlers={handlers}>
        <Probe />
      </FeedbackProvider>,
    );
    return { value, events };
  }

  test("a choice by pointer or keyboard reports select once, and passes the result on", () => {
    const calls: unknown[][] = [];
    const { value, events } = run(() =>
      useSelectFeedback((...args: unknown[]) => (calls.push(args), "kept")),
    );
    expect(value("a", { source: "mouse" })).toBe("kept");
    value("b", { source: "keyboard" });
    expect(calls).toHaveLength(2);
    expect(events).toEqual([
      ["select", { source: "pointer" }],
      ["select", { source: "keyboard" }],
    ]);
  });

  test("a restored, programmatic or canceled change is silent", () => {
    const { value, events } = run(() => useSelectFeedback());
    value("a", { source: "programmatic" });
    value("b", { source: "mouse", canceled: true });
    value("c");
    expect(events).toEqual([]);
  });

  test("a checkbox item reports toggle with the state it moved to", () => {
    const { value, events } = run(() => useToggleFeedback());
    value(true, { source: "mouse" });
    value(false, { source: "keyboard" });
    expect(events).toEqual([
      ["toggle", { source: "pointer", on: true }],
      ["toggle", { source: "keyboard", on: false }],
    ]);
  });

  test("an action reports select, from the key, the pointer or the agent that ran it", () => {
    const { value, events } = run(() => useActionFeedback());
    value("copy", { source: "keyboard" });
    value("copy", { source: "mouse" });
    value("copy", { source: "agent" });
    value("copy", { source: "programmatic" });
    expect(events.map(([, detail]) => detail)).toEqual([
      { source: "keyboard" },
      { source: "pointer" },
      { source: "agent" },
    ]);
  });

  test("select, menu, command, calendar and morph select wrap the handlers of the person's choice", () => {
    expect(code("select.tsx")).toContain("useSelectFeedback");
    expect(code("select.tsx")).toContain("useOpenFeedback");
    const menu = code("menu.tsx");
    for (const hook of [
      "useOpenFeedback",
      "useSelectFeedback",
      "useToggleFeedback",
      "useActionFeedback",
    ]) {
      expect(menu).toContain(hook);
    }
    expect(code("command.tsx")).toContain("useActionFeedback");
    expect(code("calendar.tsx")).toContain("useSelectFeedback");
    expect(code("morph-select.tsx")).toContain('emit("select"');
  });

  test("dismissals, saves and files report what happened", () => {
    expect(code("announcement-bar.tsx")).toContain('emit("dismiss"');
    expect(code("inline-edit.tsx")).toContain('"success"');
    const dropzone = code("file-dropzone.tsx");
    expect(dropzone).toContain('emit("success"');
    expect(dropzone).toContain('emit("error"');
    expect(code("tag-input.tsx")).toContain('feedback("dismiss"');
    expect(code("expanding-search.tsx")).toContain('emit(next ? "open" : "close"');
  });

  test("menu installs the feedback seam", () => {
    expect(registry.items.find((entry) => entry.name === "menu")?.registryDependencies).toContain(
      "@okui/feedback",
    );
  });
});

describe("the header sound control", () => {
  test("is off until the reader turns it on, and clamps what is stored", async () => {
    const { DEFAULT_SITE_SOUND, sanitizeSiteSound } = await import("../../app/_lib/site-sound");
    expect(DEFAULT_SITE_SOUND.enabled).toBe(false);
    expect(sanitizeSiteSound(null)).toEqual(DEFAULT_SITE_SOUND);
    expect(sanitizeSiteSound({ enabled: true, volume: 3 })).toEqual({ enabled: true, volume: 1 });
    expect(sanitizeSiteSound({ enabled: true, volume: -1 }).volume).toBe(0);
    expect(sanitizeSiteSound({ enabled: "yes" as never, volume: Number.NaN })).toEqual(
      DEFAULT_SITE_SOUND,
    );
  });

  test("the header holds the button and both locales have its words", async () => {
    expect(read("app/_components/layout/site-header.tsx")).toContain("<HeaderTools");
    expect(read("app/_components/layout/header-tools.tsx")).toContain("setSiteSound({ enabled");
    expect(read("app/_components/layout/preview-settings-panel.tsx")).toContain("<SoundVolume");
    expect(read("app/_components/layout/site-root.tsx")).toContain("<SiteSoundProvider>");
    const { siteMessages } = await import("../../app/_lib/messages");
    for (const locale of ["en", "ar"] as const) {
      for (const key of [
        "soundOn",
        "soundOff",
        "soundVolume",
        "soundNote",
        "soundReduced",
      ] as const) {
        expect(siteMessages[locale][key].length).toBeGreaterThan(0);
      }
    }
  });
});

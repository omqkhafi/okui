"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";

const TEXTURES = [
  { texture: "glow", name: "توهج" },
  { texture: "dither", name: "منقّط" },
] as const;

// The same three shapes in both textures, side by side.
export default function BeamDitherArExample() {
  const [active, setActive] = useState(true);

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {TEXTURES.map(({ texture, name }) => (
          <div
            key={texture}
            className="flex flex-col gap-3 rounded-(--ok-radius-surface) bg-card p-4 shadow-md"
          >
            <p className="font-semibold">{name}</p>
            <div className="relative grid h-24 place-items-center rounded-(--ok-radius-control) bg-muted/50">
              <Beam texture={texture} active={active} />
              الحافة
            </div>
            <div className="relative grid h-12 place-items-center rounded-(--ok-radius-control) bg-muted/50">
              <Beam texture={texture} shape="line" active={active} />
              الخط
            </div>
            <Button variant="secondary" fullWidth>
              <Beam texture={texture} shape="small" motion="pulse" active={active} />
              الزر
            </Button>
          </div>
        ))}
      </div>
      <Button variant="ghost" className="self-center" onClick={() => setActive(!active)}>
        {active ? "أوقف" : "ابدأ"}
      </Button>
    </div>
  );
}

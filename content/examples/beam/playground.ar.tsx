"use client";

import { useState } from "react";

import { Beam, type BeamProps, type BeamTone } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Slider } from "@/components/okui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

type Choice = Required<Pick<BeamProps, "motion" | "shape" | "texture" | "finish">>;

const CHOICES: { key: keyof Choice; name: string; options: [string, string][] }[] = [
  {
    key: "motion",
    name: "الحركة",
    options: [
      ["travel", "تدور"],
      ["pulse", "تنبض"],
    ],
  },
  {
    key: "shape",
    name: "الشكل",
    options: [
      ["edge", "الحافة"],
      ["line", "خط"],
      ["small", "صغير"],
      ["outer", "هالة"],
    ],
  },
  {
    key: "texture",
    name: "الملمس",
    options: [
      ["glow", "توهج"],
      ["dither", "نقاط"],
    ],
  },
  {
    key: "finish",
    name: "الختام",
    options: [
      ["fade", "تلاشٍ"],
      ["wave", "موجة"],
      ["fall", "تساقط"],
    ],
  },
];

const TONES: [BeamTone, string][] = [
  ["colorful", "ملوّن"],
  ["mono", "حبر"],
  ["ocean", "محيط"],
  ["sunset", "غروب"],
  ["forest", "غابة"],
  ["candy", "حلوى"],
  ["ice", "جليد"],
  ["gold", "ذهبي"],
];

// Every choice on one surface. Stop plays the finish you picked.
export default function BeamPlaygroundArExample() {
  const [choice, setChoice] = useState<Choice>({
    motion: "travel",
    shape: "edge",
    texture: "glow",
    finish: "wave",
  });
  const [tone, setTone] = useState<BeamTone>("colorful");
  const [brightness, setBrightness] = useState(1);
  const [hue, setHue] = useState(0);
  const [active, setActive] = useState(true);

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4">
        <div className="relative my-2 flex h-28 flex-col justify-center gap-2 rounded-(--ok-radius-surface) bg-muted/50 px-5">
          <Beam {...choice} tone={tone} brightness={brightness} hue={hue} active={active} />
          <span className="h-2 w-2/5 rounded-full bg-foreground/15" />
          <span className="h-2 w-4/5 rounded-full bg-foreground/10" />
          <span className="h-2 w-3/5 rounded-full bg-foreground/10" />
        </div>
        {CHOICES.map(({ key, name, options }) => (
          <Field key={key}>
            <FieldLabel>{name}</FieldLabel>
            <Segmented
              value={choice[key]}
              onValueChange={(next) => next && setChoice({ ...choice, [key]: next })}
            >
              {options.map(([value, text]) => (
                <SegmentedItem key={value} value={value}>
                  {text}
                </SegmentedItem>
              ))}
            </Segmented>
          </Field>
        ))}
        <ToggleGroup
          aria-label="اللون"
          className="flex-wrap"
          value={[tone]}
          onValueChange={(next) => next[0] && setTone(next[0] as BeamTone)}
        >
          {TONES.map(([value, text]) => (
            <ToggleGroupItem key={value} value={value}>
              {text}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Field>
          <FieldLabel>السطوع</FieldLabel>
          <Slider
            min={0.5}
            max={2}
            step={0.1}
            showValue
            value={brightness}
            onValueChange={(next) => setBrightness(next as number)}
          />
        </Field>
        <Field>
          <FieldLabel>دوران اللون</FieldLabel>
          <Slider
            min={0}
            max={360}
            step={15}
            showValue
            value={hue}
            onValueChange={(next) => setHue(next as number)}
          />
        </Field>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={() => setActive(!active)}>{active ? "أوقف" : "ابدأ"}</Button>
      </CardFooter>
    </Card>
  );
}

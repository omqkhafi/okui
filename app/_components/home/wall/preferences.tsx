// SPDX-License-Identifier: Apache-2.0
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Segmented } from "@/components/okui/segmented";
import { Slider } from "@/components/okui/slider";
import { Switch } from "@/components/okui/switch";

import type { SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Preferences",
    description: "Saved as you change them.",
    mentions: "Mentions",
    mentionsHint: "Tell me when someone names me.",
    sounds: "Sounds",
    soundsHint: "A soft tick on each choice.",
    volume: "Volume",
    density: "Density",
    compact: "Compact",
    cozy: "Cozy",
    roomy: "Roomy",
  },
  ar: {
    title: "التفضيلات",
    description: "تُحفظ مع كل تغيير.",
    mentions: "الإشارات",
    mentionsHint: "أخبرني حين يذكرني أحد.",
    sounds: "الأصوات",
    soundsHint: "نقرة خفيفة مع كل اختيار.",
    volume: "مستوى الصوت",
    density: "الكثافة",
    compact: "مضغوط",
    cozy: "مريح",
    roomy: "واسع",
  },
} as const;

export function PreferencesScene({ lang }: SceneProps) {
  const t = COPY[lang];
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel>{t.mentions}</FieldLabel>
              <FieldDescription>{t.mentionsHint}</FieldDescription>
            </FieldContent>
            <Switch defaultChecked />
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel>{t.sounds}</FieldLabel>
              <FieldDescription>{t.soundsHint}</FieldDescription>
            </FieldContent>
            <Switch />
          </Field>
        </FieldGroup>
        <Slider variant="wave" aria-label={t.volume} defaultValue={62} showValue />
        <Segmented
          fullWidth
          aria-label={t.density}
          defaultValue="cozy"
          options={[
            { value: "compact", label: t.compact },
            { value: "cozy", label: t.cozy },
            { value: "roomy", label: t.roomy },
          ]}
        />
      </CardContent>
    </Card>
  );
}

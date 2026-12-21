"use client";

import { useState } from "react";

import { Bubble, BubbleContent } from "@/components/okui/bubble";
import { Button } from "@/components/okui/button";
import { Card, CardContent } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { CheckIcon } from "@/lib/okui/icons/check";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

export default function BubbleOverlaysExample() {
  const [fixed, setFixed] = useState(false);

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <Bubble variant="default" align="end">
          <Tooltip>
            <TooltipTrigger render={<BubbleContent render={<button type="button" />} />}>
              هل أزلت المسار القديم من السجل؟
            </TooltipTrigger>
            <TooltipContent>
              <span className="inline-flex items-center gap-1.5">
                <Icon icon={CheckIcon} className="size-3.5" aria-hidden />
                <span>قُرئت الساعة 14:04</span>
              </span>
            </TooltipContent>
          </Tooltip>
        </Bubble>

        <Bubble variant={fixed ? "success" : "destructive"} align="start">
          <Popover>
            <PopoverTrigger render={<BubbleContent render={<button type="button" />} />}>
              <span className="inline-flex items-center gap-1.5">
                <Icon icon={fixed ? CheckIcon : InfoCircleIcon} className="size-4" aria-hidden />
                <span>
                  {fixed ? "نجح البناء عند إعادة المحاولة (0 أخطاء)." : "فشل تشغيل أمر البناء."}
                </span>
              </span>
            </PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>{fixed ? "نتيجة البناء" : "فشل الأمر"}</PopoverTitle>
                <PopoverDescription>
                  {fixed
                    ? "تمت مزامنة السجل وبناء جميع المسارات الثابتة بنجاح."
                    : "خرج بالرمز 1: ينقص مسار هدف في registry.json."}
                </PopoverDescription>
              </PopoverHeader>
              <PopoverFooter>
                <PopoverClose render={<Button variant="secondary" size="sm" />}>إغلاق</PopoverClose>
                <PopoverClose
                  render={<Button size="sm" onClick={() => setFixed((value) => !value)} />}
                >
                  {fixed ? "إعادة الخطأ" : "إعادة البناء"}
                </PopoverClose>
              </PopoverFooter>
            </PopoverContent>
          </Popover>
        </Bubble>
      </CardContent>
    </Card>
  );
}

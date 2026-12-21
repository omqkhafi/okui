"use client";

import { useState } from "react";

import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleMeta,
  BubbleQuote,
  BubbleReaction,
  BubbleReactions,
} from "@/components/okui/bubble";
import { Card, CardContent } from "@/components/okui/card";

export default function BubbleOverviewExample() {
  const [liked, setLiked] = useState(true);
  const [sparked, setSparked] = useState(false);

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <BubbleGroup align="start">
          <Bubble variant="secondary">
            <BubbleContent>
              جمعت الرسائل المتتالية، وعكست المحاذاة مع اتجاه القراءة، وأبقيت كل سطح مسطّحًا بلا حدود.
            </BubbleContent>
          </Bubble>
          <Bubble variant="secondary" shape="tail">
            <BubbleContent>
              العربية والإنجليزية تتّجه كلٌّ منهما حسب حروفها داخل الخيط نفسه.
              <BubbleMeta time="14:02" />
            </BubbleContent>
          </Bubble>
        </BubbleGroup>

        <Bubble variant="default" align="end" shape="tail">
          <BubbleContent>
            <BubbleQuote author="نادية">
              العربية والإنجليزية تتّجه كلٌّ منهما حسب حروفها داخل الخيط نفسه.
            </BubbleQuote>
            <span>جاهز للنشر. وأضفت التفاعلات على الحافة أيضًا.</span>
            <BubbleMeta time="14:03" status="read" />
          </BubbleContent>
          <BubbleReactions>
            <BubbleReaction
              label="إعجاب"
              count={liked ? 2 : 1}
              pressed={liked}
              onPressedChange={setLiked}
            >
              👍
            </BubbleReaction>
            <BubbleReaction
              label="نجوم"
              count={sparked ? 1 : 0}
              pressed={sparked}
              onPressedChange={setSparked}
            >
              ✨
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>
      </CardContent>
    </Card>
  );
}

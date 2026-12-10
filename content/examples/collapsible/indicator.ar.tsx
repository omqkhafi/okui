import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { Icon } from "@/components/okui/icon";

// The chevron is the default. indicatorPosition moves it, indicator={false} removes it, and a node
// of your own replaces it: it is not turned, and answers the state with group-data-open/collapsible-trigger.
export default function CollapsibleIndicatorExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Collapsible variant="outline">
        <CollapsibleTrigger indicatorPosition="start">المؤشر في البداية</CollapsibleTrigger>
        <CollapsiblePanel>يأتي السهم أولًا، في جهة بداية الصفحة.</CollapsiblePanel>
      </Collapsible>
      <Collapsible variant="outline">
        <CollapsibleTrigger indicator={false}>بلا مؤشر</CollapsibleTrigger>
        <CollapsiblePanel>ما زال الزناد يقول إن كانت مفتوحة، عبر aria-expanded.</CollapsiblePanel>
      </Collapsible>
      <Collapsible variant="outline">
        <CollapsibleTrigger
          indicator={
            <>
              <Icon
                icon={Add01Icon}
                className="size-4 group-data-open/collapsible-trigger:hidden"
              />
              <Icon
                icon={MinusSignIcon}
                className="hidden size-4 group-data-open/collapsible-trigger:block"
              />
            </>
          }
        >
          زائد وناقص
        </CollapsibleTrigger>
        <CollapsiblePanel>مؤشرك الخاص يتبدل بحالة الزناد.</CollapsiblePanel>
      </Collapsible>
    </div>
  );
}

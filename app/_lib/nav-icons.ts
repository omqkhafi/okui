// SPDX-License-Identifier: Apache-2.0
// The icon beside each page in the sidebar and the mobile menu. Keyed by the locale-free path of a
// page. Only pages that are not listed below another page have one: the pages below a page (a
// component's icon, group or float page) read as part of it. `tests/unit/site.test.ts` fails when
// a page has no icon or an entry names a page that is gone, so a new page gets one with its file.
import { FileCodeIcon } from "@/lib/okui/icons/file-code";
import type { IconData } from "@/lib/okui/icon-render";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { AlignLeftIcon } from "@/lib/okui/icons/align-left";
import { AlphabetIcon } from "@/lib/okui/icons/alphabet";
import { AppsIcon } from "@/lib/okui/icons/apps";
import { ArrowDownIcon } from "@/lib/okui/icons/arrow-down";
import { BrainIcon } from "@/lib/okui/icons/brain";
import { AttachmentIcon } from "@/lib/okui/icons/attachment";
import { ArrowLeftRightIcon } from "@/lib/okui/icons/arrow-left-right";
import { BadgeCheckIcon } from "@/lib/okui/icons/badge-check";
import { BellRingIcon } from "@/lib/okui/icons/bell-ring";
import { BookIcon } from "@/lib/okui/icons/book";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { CalendarAddIcon } from "@/lib/okui/icons/calendar-add";
import { CardsIcon } from "@/lib/okui/icons/cards";
import { CarouselIcon } from "@/lib/okui/icons/carousel";
import { ChartAreaIcon } from "@/lib/okui/icons/chart-area";
import { ChartBarIcon } from "@/lib/okui/icons/chart-bar";
import { ChartBarHorizontalIcon } from "@/lib/okui/icons/chart-bar-horizontal";
import { ChartDonutIcon } from "@/lib/okui/icons/chart-donut";
import { ChartLineIcon } from "@/lib/okui/icons/chart-line";
import { ChartPieIcon } from "@/lib/okui/icons/chart-pie";
import { CheckSquareIcon } from "@/lib/okui/icons/check-square";
import { ChevronsUpDownIcon } from "@/lib/okui/icons/chevrons-up-down";
import { CircleDotIcon } from "@/lib/okui/icons/circle-dot";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { CollapseIcon } from "@/lib/okui/icons/collapse";
import { CodeIcon } from "@/lib/okui/icons/code";
import { ColorWheelIcon } from "@/lib/okui/icons/color-wheel";
import { ColumnsIcon } from "@/lib/okui/icons/columns";
import { CommandIcon } from "@/lib/okui/icons/command";
import { ComponentIcon } from "@/lib/okui/icons/component";
import { CropIcon } from "@/lib/okui/icons/crop";
import { CursorClickIcon } from "@/lib/okui/icons/cursor-click";
import { DividerIcon } from "@/lib/okui/icons/divider";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { EditIcon } from "@/lib/okui/icons/edit";
import { EqualizerIcon } from "@/lib/okui/icons/equalizer";
import { ExpandIcon } from "@/lib/okui/icons/expand";
import { EyedropperIcon } from "@/lib/okui/icons/eyedropper";
import { FileUploadIcon } from "@/lib/okui/icons/file-upload";
import { GaugeIcon } from "@/lib/okui/icons/gauge";
import { GridIcon } from "@/lib/okui/icons/grid";
import { InboxIcon } from "@/lib/okui/icons/inbox";
import { KeyboardIcon } from "@/lib/okui/icons/keyboard";
import { LandingPageIcon } from "@/lib/okui/icons/landing-page";
import { LayersIcon } from "@/lib/okui/icons/layers";
import { LayoutDashboardIcon } from "@/lib/okui/icons/layout-dashboard";
import { ListCheckIcon } from "@/lib/okui/icons/list-check";
import { ListIcon } from "@/lib/okui/icons/list";
import { ListTreeIcon } from "@/lib/okui/icons/list-tree";
import { LoadingIcon } from "@/lib/okui/icons/loading";
import { MapIcon } from "@/lib/okui/icons/map";
import { MegaphoneIcon } from "@/lib/okui/icons/megaphone";
import { MenuIcon } from "@/lib/okui/icons/menu";
import { MessagesIcon } from "@/lib/okui/icons/messages";
import { MessageDotsIcon } from "@/lib/okui/icons/message-dots";
import { MessageIcon } from "@/lib/okui/icons/message";
import { MessageTextIcon } from "@/lib/okui/icons/message-text";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";
import { MouseIcon } from "@/lib/okui/icons/mouse";
import { PanelBottomIcon } from "@/lib/okui/icons/panel-bottom";
import { PinIcon } from "@/lib/okui/icons/pin";
import { PowerSwitchIcon } from "@/lib/okui/icons/power-switch";
import { ProgressCircleIcon } from "@/lib/okui/icons/progress-circle";
import { RadarIcon } from "@/lib/okui/icons/radar";
import { RouteIcon } from "@/lib/okui/icons/route";
import { Heading1Icon } from "@/lib/okui/icons/heading-1";
import { SendIcon } from "@/lib/okui/icons/send";
import { StepsIcon } from "@/lib/okui/icons/steps";
import { SalesFunnelIcon } from "@/lib/okui/icons/sales-funnel";
import { SignatureIcon } from "@/lib/okui/icons/signature";
import { SpeedometerIcon } from "@/lib/okui/icons/speedometer";
import { SplitIcon } from "@/lib/okui/icons/split";
import { StarIcon } from "@/lib/okui/icons/star";
import { TableIcon } from "@/lib/okui/icons/table";
import { TagIcon } from "@/lib/okui/icons/tag";
import { TagsIcon } from "@/lib/okui/icons/tags";
import { TextCursorIcon } from "@/lib/okui/icons/text-cursor";
import { TextFrameIcon } from "@/lib/okui/icons/text-frame";
import { TimelineIcon } from "@/lib/okui/icons/timeline";
import { TimerIcon } from "@/lib/okui/icons/timer";
import { UndoIcon } from "@/lib/okui/icons/undo";
import { UserCircleIcon } from "@/lib/okui/icons/user-circle";
import { WindowIcon } from "@/lib/okui/icons/window";
import { ShieldLockIcon } from "@/lib/okui/icons/shield-lock";
import { FlagIcon } from "@/lib/okui/icons/flag";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
import { MicIcon } from "@/lib/okui/icons/mic";
import { ChipIcon } from "@/lib/okui/icons/chip";
import { SparklesIcon } from "@/lib/okui/icons/sparkles";
import { QuoteIcon } from "@/lib/okui/icons/quote";
import { DatabaseIcon } from "@/lib/okui/icons/database";
import { BugIcon } from "@/lib/okui/icons/bug";
import { TerminalIcon } from "@/lib/okui/icons/terminal";
import { ToolboxIcon } from "@/lib/okui/icons/toolbox";
import { WrenchIcon } from "@/lib/okui/icons/wrench";

export const NAV_ICONS: Readonly<Record<string, IconData>> = {
  "/docs": BookIcon,
  "/docs/installation": DownloadIcon,
  "/docs/foundation": LayersIcon,

  "/docs/components": LayoutDashboardIcon,
  // Actions
  "/docs/components/button": CursorClickIcon,
  // Form controls
  "/docs/components/label": TagIcon,
  "/docs/components/field": TextFrameIcon,
  "/docs/components/input": TextCursorIcon,
  "/docs/components/textarea": AlignLeftIcon,
  "/docs/components/select": ChevronsUpDownIcon,
  "/docs/components/tag-input": TagsIcon,
  "/docs/components/inline-edit": EditIcon,
  "/docs/components/rich-text-editor": AlphabetIcon,
  "/docs/components/checkbox": CheckSquareIcon,
  "/docs/components/radio": CircleDotIcon,
  "/docs/components/switch": PowerSwitchIcon,
  "/docs/components/segmented": ColumnsIcon,
  "/docs/components/slider": EqualizerIcon,
  "/docs/components/rating": StarIcon,
  "/docs/components/color-picker": EyedropperIcon,
  "/docs/components/image-cropper": CropIcon,
  "/docs/components/file-dropzone": FileUploadIcon,
  "/docs/components/signature-pad": SignatureIcon,
  // Date and time
  "/docs/components/calendar": CalendarIcon,
  "/docs/components/date-picker": CalendarAddIcon,
  "/docs/components/slot-picker": ClockIcon,
  // Navigation
  "/docs/components/menu": MenuIcon,
  "/docs/components/command": CommandIcon,
  "/docs/components/pagination": MoreHorizontalIcon,
  "/docs/components/breadcrumb": RouteIcon,
  "/docs/components/tree": ListTreeIcon,
  // Layout
  "/docs/components/separator": DividerIcon,
  "/docs/components/scroll-area": MouseIcon,
  "/docs/components/resizable": ExpandIcon,
  "/docs/components/collapsible": CollapseIcon,
  "/docs/components/accordion": ListIcon,
  "/docs/components/card": CardsIcon,
  "/docs/components/table": TableIcon,
  "/docs/components/carousel": CarouselIcon,
  "/docs/components/waterfall": ChartBarHorizontalIcon,
  // Data display
  "/docs/components/icon": ComponentIcon,
  "/docs/components/badge": BadgeCheckIcon,
  "/docs/components/kbd": KeyboardIcon,
  "/docs/components/avatar": UserCircleIcon,
  "/docs/components/meter": SpeedometerIcon,
  "/docs/components/countdown": TimerIcon,
  "/docs/components/timeline": TimelineIcon,
  "/docs/components/matrix-chart": GridIcon,
  "/docs/components/line-chart": ChartLineIcon,
  "/docs/components/area-chart": ChartAreaIcon,
  "/docs/components/bar-chart": ChartBarIcon,
  "/docs/components/pie-chart": ChartPieIcon,
  "/docs/components/radar-chart": RadarIcon,
  "/docs/components/radial-chart": ProgressCircleIcon,
  "/docs/components/ring-chart": ChartDonutIcon,
  "/docs/components/gauge-chart": GaugeIcon,
  "/docs/components/sankey-chart": SplitIcon,
  "/docs/components/funnel-chart": SalesFunnelIcon,
  "/docs/components/heatmap-chart": AppsIcon,
  "/docs/components/sunburst-chart": ColorWheelIcon,
  "/docs/components/gantt-chart": ChartBarHorizontalIcon,
  "/docs/components/choropleth-chart": MapIcon,
  "/docs/components/chart-utilities": WrenchIcon,
  // Feedback
  "/docs/components/skeleton": LandingPageIcon,
  "/docs/components/empty-state": InboxIcon,
  "/docs/components/loader": LoadingIcon,
  "/docs/components/alert": AlertIcon,
  "/docs/components/toast": BellRingIcon,
  "/docs/components/undo-toast": UndoIcon,
  "/docs/components/code": CodeIcon,
  "/docs/components/trace": StepsIcon,
  "/docs/components/markdown": Heading1Icon,
  "/docs/components/message": MessageDotsIcon,
  "/docs/components/message-scroller": ArrowDownIcon,
  "/docs/components/prompt-input": SendIcon,
  "/docs/components/attachment": AttachmentIcon,
  "/docs/components/reasoning": BrainIcon,
  "/docs/components/tool": ToolboxIcon,
  "/docs/components/confirmation": ShieldLockIcon,
  "/docs/components/plan": ListCheckIcon,
  "/docs/components/terminal": TerminalIcon,
  "/docs/components/stack-trace": BugIcon,
  "/docs/components/context": DatabaseIcon,
  "/docs/components/citation": QuoteIcon,
  "/docs/components/suggestions": SparklesIcon,
  "/docs/components/model-picker": ChipIcon,
  "/docs/components/marker": FlagIcon,
  "/docs/components/question": HelpCircleIcon,
  "/docs/components/voice": MicIcon,
  "/docs/components/diff-review": FileCodeIcon,
  "/docs/components/activity": TimelineIcon,
  "/docs/components/checkpoint": FlagIcon,
  "/docs/components/agent-status": TimerIcon,
  "/docs/components/voice-note": MicIcon,
  "/docs/components/announcement-bar": MegaphoneIcon,
  "/docs/components/marquee": ArrowLeftRightIcon,
  "/docs/components/beam": StarIcon,
  "/docs/components/wave": LayersIcon,
  // Overlays
  "/docs/components/tooltip": MessageTextIcon,
  "/docs/components/popover": MessageIcon,
  "/docs/components/dialog": WindowIcon,
  "/docs/components/drawer": PanelBottomIcon,
  "/docs/components/float": PinIcon,
  "/docs/patterns": LayersIcon,
  "/docs/patterns/chat": MessagesIcon,
};

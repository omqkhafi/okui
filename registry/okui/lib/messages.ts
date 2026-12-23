// SPDX-License-Identifier: Apache-2.0

/** The text of a Field error, for each problem the browser can find in a value. */
export type FieldErrors = {
  /** A value is required. The variant follows the kind of control. */
  valueMissing: {
    text: string;
    checkbox: string;
    radioGroup: string;
    checkboxGroup: string;
    select: string;
    file: string;
  };
  typeMismatch: { email: string; url: string; other: string };
  /** `title` is the control's own explanation of the format, when it has one. */
  patternMismatch: (title?: string) => string;
  /** `count` is the minimum number of characters. */
  tooShort: (count: number) => string;
  /** `count` is the maximum number of characters. */
  tooLong: (count: number) => string;
  /** `min` and `max` arrive already formatted for the type of the control. */
  rangeUnderflow: (min: string) => string;
  rangeOverflow: (max: string) => string;
  /** The two values on either side of the typed one that the step allows. */
  stepMismatch: (low: string, high: string) => string;
  /** Used when the two nearest values cannot be computed. */
  stepMismatchFallback: string;
  badInput: { number: string; other: string };
};

/** The text of a File Dropzone: its prompts, the reasons a file is refused, and what it says aloud. */
export type FileDropzoneMessages = {
  /** The prompt of a zone that takes several files, and of one that takes one. */
  title: string;
  titleOne: string;
  /** The prompt while files that would be accepted are over the zone, and while they would not be. */
  titleActive: string;
  titleReject: string;
  chooseFiles: string;
  chooseFile: string;
  replaceFile: string;
  addMore: string;
  /** Beside the button of a compact zone that holds no file. */
  noFile: string;
  /** The page-wide overlay. */
  dropAnywhere: string;
  /** A list of words in the language: "images, PDF and video". */
  join: (items: string[]) => string;
  /** The line about the types a zone takes, with the words already joined. */
  accepted: (types: string) => string;
  maxSize: (size: string) => string;
  minSize: (size: string) => string;
  maxFiles: (max: number) => string;
  maxTotal: (size: string) => string;
  /** What `accept` ranges such as `image/*` are called. */
  kinds: { image: string; video: string; audio: string; text: string };
  /** The names of the units of a size: bytes, then each step of 1024. */
  units: { b: string; kb: string; mb: string; gb: string; tb: string };
  /** Why a file was refused. A reason from your own `validate` is shown as you wrote it. */
  reasons: {
    type: string;
    tooLarge: (max: string) => string;
    tooSmall: (min: string) => string;
    tooMany: (max: number) => string;
    duplicate: string;
    total: (max: string) => string;
  };
  listLabel: string;
  rejectedLabel: string;
  dismiss: string;
  remove: (name: string) => string;
  cancelUpload: (name: string) => string;
  retry: string;
  retryFile: (name: string) => string;
  progressLabel: (name: string) => string;
  status: { pending: string; uploading: string; done: string; failed: string };
  failedWith: (reason: string) => string;
  /** The reason shown when an upload failed without saying why. */
  uploadFailed: string;
  /** What a screen reader hears. */
  announce: {
    added: (count: number, names: string) => string;
    rejected: (count: number) => string;
    removed: (name: string) => string;
    uploaded: (name: string) => string;
    failed: (name: string, reason: string) => string;
    allUploaded: (count: number) => string;
    someFailed: (done: number, failed: number) => string;
    more: (count: number) => string;
  };
};

/** The text of the table family: its tools, its states and what it says aloud. */
export type TableMessages = {
  yes: string;
  no: string;
  search: string;
  filter: string;
  filterColumn: (name: string) => string;
  contains: string;
  min: string;
  max: string;
  from: string;
  to: string;
  clearFilter: string;
  reset: string;
  columns: string;
  resetColumns: string;
  density: string;
  densities: { compact: string; default: string; comfortable: string };
  export: string;
  sortAscending: string;
  sortDescending: string;
  removeSort: string;
  hideColumn: string;
  pinStart: string;
  pinEnd: string;
  unpin: string;
  moveStart: string;
  moveEnd: string;
  columnOptions: (name: string) => string;
  /** Said after a sort changes. */
  sorted: (name: string, direction: "ascending" | "descending" | "none") => string;
  /** How many rows match, said after a search or a filter. */
  results: (count: number) => string;
  selected: (count: number) => string;
  selectAll: string;
  selectPage: string;
  selectAllMatching: (count: number) => string;
  clearSelection: string;
  selectRow: (name: string) => string;
  rowActions: (name: string) => string;
  showDetails: (name: string) => string;
  expandRow: (name: string) => string;
  collapseRow: (name: string) => string;
  /** The name of a row that has no name of its own. */
  rowName: (number: number) => string;
  selectionColumn: string;
  detailsColumn: string;
  actionsColumn: string;
  retry: string;
  loading: string;
  loadMore: string;
  loaded: (loaded: number, total: number) => string;
  resizeColumn: (name: string) => string;
  /** The label of the field that edits one cell. */
  editCell: (column: string, row: string) => string;
  gridInstructions: string;
  edit: string;
  save: string;
  cancel: string;
  delete: string;
  addRow: string;
  editRow: (name: string) => string;
  saveRow: (name: string) => string;
  cancelRow: (name: string) => string;
  deleteRow: (name: string) => string;
  rowDeleted: (name: string) => string;
  rowSaved: (name: string) => string;
  rowAdded: string;
  newRow: string;
  saveFailed: string;
  undo: string;
  redo: string;
  undone: string;
  redone: string;
  invalidValue: string;
  required: string;
  /** The name of the box that shows and edits the value of the active cell. */
  cellValue: (cell: string) => string;
  rowNumbers: string;
  copied: (count: number) => string;
  pasted: (count: number) => string;
  cleared: (count: number) => string;
  filled: (count: number) => string;
  fillHandle: string;
  /** Cells a paste could not write. */
  skipped: (n: number) => string;
  columnWidth: (name: string, width: number) => string;
  columnMoved: (name: string, position: number, total: number) => string;
  branchFailed: (name: string) => string;
  loadFailed: string;
  pagesOf: (name: string) => string;
  rangeSelected: (rows: number, columns: number) => string;
  count: string;
  sum: string;
  average: string;
  lowest: string;
  highest: string;
};

export type TraceMessages = {
  /** Said after the title of a link that opens in a new tab, for a screen reader. */
  opensInNewTab: string;
};

export type MarkdownMessages = {
  /** Said after the text of a link that opens in a new tab, for a screen reader. */
  opensInNewTab: string;
  /** The name of the region that scrolls a wide table. */
  table: string;
  /** The names of the box of a task in a list, which cannot be changed. */
  taskDone: string;
  taskTodo: string;
};

export type MessageMessages = {
  /** The names of the two kinds of turn, for a screen reader moving by article. */
  you: string;
  assistant: string;
  /** The name of the group of actions under a turn. */
  actions: string;
  copy: string;
  copied: string;
  goodResponse: string;
  badResponse: string;
  /** The group of arrows and the position that moves between versions of a turn. */
  versions: string;
  previousVersion: string;
  nextVersion: string;
  /** "2 of 3": the version that is shown. */
  versionOf: (position: number, total: number) => string;
  /** Said once while a turn waits for its first words. */
  pending: string;
  /** The notices of a turn that did not finish. */
  error: string;
  stopped: string;
};

/** Localized strings for the Bubble component and its parts. */
export type BubbleMessages = {
  /** Shown beside a timestamp when a message has been edited. */
  edited: string;
  /** Accessible delivery receipt labels for a bubble's status icon. */
  sending: string;
  sent: string;
  delivered: string;
  read: string;
  failed: string;
  /** Announced by a typing indicator when no sender name is given. */
  typing: string;
  /** Announced by a typing indicator with a sender name, e.g. "Sara is typing". */
  typingBy: (name: string) => string;
  /** Accessible name for a quoted reply when no custom label is provided. */
  replyTo: (author: string) => string;
  /** Accessible label combining a reaction name and its count. */
  reactionCount: (label: string, count: number) => string;
};

export type MessageScrollerMessages = {
  /** The name of the log that holds a conversation. */
  label: string;
  /** The button that goes back to the newest turn. */
  jumpToLatest: string;
};

export type PromptInputMessages = {
  /** The name of the field, for a screen reader. */
  label: string;
  placeholder: string;
  send: string;
  stop: string;
};

export type AttachmentMessages = {
  /** The name of the list of attached files. */
  list: string;
  /** The name of a file's remove button. */
  remove: (name: string) => string;
  /** The name of the progress of an upload. */
  uploading: (name: string) => string;
  /** Said under a file whose upload failed, when no reason is given. */
  failed: string;
};

export type ReasoningMessages = {
  /** The title while the model is thinking. */
  thinking: string;
  /** The title when it is done and no duration is known. */
  thought: string;
  /** The title when it is done, with how long it took already written (`12 sec`). */
  thoughtFor: (duration: string) => string;
  /** The button that stops the thinking and asks for the answer. */
  answerNow: string;
};

export type ToolMessages = {
  /** Before the tool starts, such as while its input is still being written. Said before the name. */
  pending: string;
  /** A person has to allow it. Said before the name. */
  approval: string;
  running: string;
  done: string;
  error: string;
  denied: string;
  inputLabel: string;
  outputLabel: string;
  errorLabel: string;
};

export type ConfirmationMessages = {
  /** Before the tool's name while a person is asked: "Allow running search_files". */
  requested: string;
  /** The same once it was allowed. */
  approved: string;
  /** The same once it was denied. */
  denied: string;
  /** Ends the question: "?" */
  question: string;
  allow: string;
  alwaysAllow: string;
  deny: string;
  /** Said under an answer that allowed it for good. */
  alwaysAllowed: string;
  /** The answer in one word, said after a title of your own: "Allowed". */
  answerAllowed: string;
  /** The same for a denial: "Denied". */
  answerDenied: string;
  /** The title of the list of what was allowed for good: "Always allowed". */
  grants: string;
  /** Said in the list when nothing was allowed for good. */
  noGrants: string;
  /** The button that takes one permission back. */
  revoke: string;
  /** The button that takes all of them back. */
  revokeAll: string;
  /** Said as a status after one was taken back, with the tool's name. */
  revoked: (name: string) => string;
  /** Said as a status after all were taken back. */
  revokedAll: string;
};

export type PlanMessages = {
  /** The title when none is given. */
  title: string;
  /** How far the plan is, with the numbers already written: "2 of 4". */
  progress: (done: string, total: string) => string;
  /** The heading of the steps still to do, when the plan is grouped. */
  todo: string;
  /** The heading of the steps already done, when the plan is grouped. */
  completed: string;
  /** Said before a step's title for a screen reader, so its state is in words. */
  pending: string;
  running: string;
  done: string;
  error: string;
  /** The name of the button that runs the next step. */
  run: string;
  /** The names of the buttons that move a step and take it out of the plan. */
  moveUp: string;
  moveDown: string;
  remove: string;
  /** Said as a status after a step was moved: "Moved to 2 of 4". The numbers are already written. */
  moved: (place: string, total: string) => string;
  /** Said as a status after a step was taken out. */
  removed: string;
};

export type TerminalMessages = {
  /** Before the command while it runs. */
  running: string;
  /** Before the command once it finished well. */
  done: string;
  /** Before the command once it exited with an error. */
  error: string;
  /** How it ended, with the code already written: "exit 1". */
  exit: (code: string) => string;
  /** Said when it ended and wrote nothing. */
  noOutput: string;
};

export type StackTraceMessages = {
  /** After the error's title: "12 frames". */
  frames: (count: number) => string;
  /** The button that shows a run of frames from packages and the runtime. */
  showInternal: (count: number) => string;
  /** The same button once they show. */
  hideInternal: (count: number) => string;
  /** The button that copies the whole stack, and what it says after. */
  copy: string;
  copied: string;
  copyFailed: string;
  /** Said for a screen reader before the error: the title does not say it failed. */
  error: string;
  /** Said when the text had no frames. */
  noFrames: string;
};

export type ContextMessages = {
  /** The title of the panel. */
  title: string;
  /** The name of the button, with the numbers already written: "Context window, 42% used". */
  label: (percent: string) => string;
  /** What is used out of what there is, in tokens, already written: "84K of 200K tokens". */
  of: (used: string, limit: string) => string;
  /** Under the bar: "42% used". */
  usedShare: (percent: string) => string;
  /** Under the bar: "116K left". */
  left: (remaining: string) => string;
  /** Said under the bar when the window is full or past it. */
  full: string;
  input: string;
  output: string;
  reasoning: string;
  cachedInput: string;
  cacheWrite: string;
  cost: string;
};

export type CitationMessages = {
  /** The title of the panel and the start of the button's name: "Source", "3 sources". */
  heading: (count: number) => string;
  /** After the first name on the button when there are more: "+2". */
  more: (count: number) => string;
  /** Said for a screen reader after a link that leaves the page. */
  opensInNewTab: string;
  /** Said before the passage a claim rests on, for a screen reader. */
  quoted: string;
};

export type SuggestionsMessages = {
  /** The name of the group of prompts. */
  label: string;
};

export type QuestionMessages = {
  /** Names the group while a person is asked. */
  asking: string;
  /** The button that sends the answer. */
  submit: string;
  /** The button that leaves it unanswered. */
  skip: string;
  /** The last choice, which opens a field for the person's own words. */
  other: string;
  /** Names the field for the person's own words. */
  otherLabel: string;
  /** Said in the field while it is empty. */
  otherPlaceholder: string;
  /** Said before the answer once it is given: "Answered". */
  answered: string;
  /** Said once it was left unanswered. */
  skipped: string;
  /** Names the answer in the line that keeps it. */
  answer: string;
  /** Joins several answers in the line that keeps them: ", " */
  join: string;
  /** How risky a choice is, said in words beside its icon. */
  risk: Record<"low" | "medium" | "high", string>;
  /** Marks the choice the model suggests. */
  recommended: string;
  /** The name of the button that takes an answer back. */
  undo: string;
  /** Said as a status when a person answers with one press: "You chose Merge now". */
  chose: (label: string) => string;
  /** Said as a status when a person takes the answer back. */
  undone: string;
};

export type AgentStatusMessages = {
  /** What the agent is doing, said in the status. */
  phases: Record<"idle" | "thinking" | "working" | "waiting" | "paused" | "done" | "error", string>;
  /** Whose move it is. */
  turn: Record<"agent" | "you", string>;
  /** The name of the button that stops the run. */
  stop: string;
  /** The name of the button that resumes a paused run. */
  resume: string;
  /** Said when the cost is close to the budget. */
  nearBudget: string;
  /** Said when the cost is over the budget. */
  overBudget: string;
  /** How long a finished run took: "Took 42 seconds". */
  tookSeconds: (seconds: number) => string;
};

export type ActivityMessages = {
  /** The name of the log. */
  label: string;
  /** The verb of a line, before what it acted on: "Read src/app.ts". */
  verbs: Record<"read" | "write" | "command" | "search" | "network" | "other", string>;
  /** The names of the filters, one for each kind. */
  kinds: Record<"read" | "write" | "command" | "search" | "network" | "other", string>;
  /** Said on a line that is not simply done. */
  status: Record<"running" | "error" | "denied" | "undone", string>;
  /** The count of all the lines: "Actions: 12". The number is already written. */
  total: (count: string) => string;
  /** The count of the failed ones: "Failed: 1". */
  failed: (count: string) => string;
  /** The count of the ones taken back: "Undone: 2". */
  undone: (count: string) => string;
  /** The name of the filter that shows only what went wrong. */
  problemsOnly: string;
  /** The name of the button that takes a change back. */
  undo: string;
  /** Said when there is nothing in the list. */
  empty: string;
  /** Said when the filters hide every line. */
  noMatch: string;
};

export type DiffReviewMessages = {
  /** The name of the region. */
  label: string;
  /** The name of the button that keeps a change, and the word for one that was kept. */
  keep: string;
  reject: string;
  kept: string;
  rejected: string;
  undecided: string;
  keepAll: string;
  rejectAll: string;
  /** The name of the button that keeps every change in one file. */
  keepFile: string;
  /** The count of all the changes: "Changes: 5". The number is already written. */
  changes: (count: string) => string;
  keptCount: (count: string) => string;
  rejectedCount: (count: string) => string;
  /** The name of the Apply button: "Apply 3 of 5". */
  apply: (kept: string, total: string) => string;
  /** The name of one change: "Change 2 of 5 in src/app.ts". */
  hunk: (place: string, total: string, path: string) => string;
  /** Said before the text of a line that was added or removed, for a screen reader. */
  added: string;
  removed: string;
  /** Read once for a screen reader: the keys. */
  hint: string;
  /** Said when there is nothing to review. */
  empty: string;
};

export type VoiceNoteMessages = {
  /** The name of the button that starts a recording. */
  record: string;
  /** Said once, as a status, when recording starts. */
  recording: string;
  /** The name of the button that throws the recording away. */
  discard: string;
  /** The name of the button that sends it. */
  send: string;
};

export type VoiceMessages = {
  /** The name of the picture for each state, read by a screen reader when you give no name. */
  states: Record<"idle" | "listening" | "speaking" | "processing", string>;
};

export type ModelPickerMessages = {
  /** The name of the button, with the model's name already written: "Model: Sonnet". */
  label: (name: string) => string;
  /** On the button when no model is chosen. */
  choose: string;
  /** The placeholder of the search field, and its name. */
  search: string;
  /** The name of the effort control. */
  effort: string;
  /** Said for a screen reader after the model that is chosen. */
  selected: string;
  /** The names of the usual effort levels. Any other value is written as it is. */
  efforts: { minimal: string; low: string; medium: string; high: string; max: string };
};

export type Messages = {
  loading: string;
  done: string;
  tryAgain: string;
  confirmByPerson: string;
  /** Describes a Hold Button: how it is used. */
  holdButtonHint: string;
  /** Shown when a Hold Button was let go too early. */
  holdButtonShort: string;
  /** Shown after a screen reader activates a Hold Button once. */
  holdButtonAgain: string;
  /** The first and the last question of a Doubt Button that is given none. */
  doubtSure: string;
  doubtLast: string;
  /** Describes a Reveal Button that shows its value only while pressed. */
  revealHoldHint: string;
  /** The name of a Reveal Button; `{label}` is what it shows. */
  revealShow: string;
  /** The label of a Slide Button that is given none. */
  slideConfirm: string;
  /** Describes the handle of a Slide Button. */
  slideHint: string;
  /** The name of a Split Button's menu button; `{action}` is the label of its main action. */
  splitMenuFor: string;
  /** The same when the main action's label is not plain text. */
  splitMenu: string;
  /** The question of a Confirm Button that has no prompt of its own. */
  confirmButtonPrompt: string;
  /** The name of its Confirm button when it has no `confirmLabel`. */
  confirmButtonConfirm: string;
  /** The name of its Cancel button. */
  confirmButtonCancel: string;
  /** Shown beside the spinner while the action runs. */
  confirmButtonPending: string;
  /** The result when the action worked. */
  confirmButtonDone: string;
  /** The result when the action failed. */
  confirmButtonError: string;
  /** The button that runs a failed action again. */
  confirmButtonRetry: string;
  /** The button that reverses a finished action. */
  confirmButtonUndo: string;
  /** Shown beside the spinner while an undo runs. */
  confirmButtonUndoing: string;
  /** Said when the question opens; `{prompt}` is the question and `{confirm}` the Confirm button. */
  confirmButtonAsk: string;
  /** The same for a Confirm that has to be held. */
  confirmButtonAskHold: string;
  /** The hint a screen reader gets after the name of a Confirm button that has to be held. */
  confirmButtonHold: string;
  /** Said when Confirm was let go before the hold was complete. */
  confirmButtonHoldShort: string;
  /** Said with the result when it can be undone. */
  confirmButtonUndoAvailable: string;
  /** The words before the seconds while a countdown runs. */
  confirmButtonCountdown: string;
  /** Said when a countdown starts; `{label}` is the words before the seconds and `{n}` the seconds. */
  confirmButtonCounting: string;
  /** Said when the question is cancelled. */
  confirmButtonCancelled: string;
  /** Said when an undo finished. */
  confirmButtonUndone: string;
  iconButtonNeedsLabel: string;
  groupNeedsLabel: string;
  floatGroupNeedsLabel: string;
  toggleNeedsLabel: string;
  toggleGroupNeedsLabel: string;
  toolbarNeedsLabel: string;
  segmentedNeedsName: string;
  segmentedItemNeedsLabel: string;
  badgeNeedsLabel: string;
  badgeStatusNeedsText: string;
  /** The name of a Badge's remove button. The text of the badge is read after it. */
  badgeRemove: string;
  badgeRemoveInLink: string;
  avatarBadgeNeedsLabel: string;
  avatarGroupNeedsLabel: string;
  /** The name of the button that shows the avatars a group hides. `{n}` is how many. */
  avatarShowMore: string;
  /** The name of that button once the rest are shown. */
  avatarShowFewer: string;
  clear: string;
  search: string;
  /** The name of the button of a link field that opens the link in a new tab. */
  openLink: string;
  /** Said by a link field when what is typed is not a link it accepts. */
  invalidUrl: string;
  /** The name of the button of a phone field that picks the country, before its code. */
  countryCode: string;
  /** The name of the search field in the list of countries. */
  searchCountries: string;
  /** Shown when no country matches what was typed in that search. */
  noCountries: string;
  /** The title of the group of countries a phone field puts first. */
  commonCountries: string;
  /** The title of the countries after them. */
  otherCountries: string;
  /** The name of the button of a phone field that dials the number. */
  callNumber: string;
  /** The name of the button of a phone field that opens a WhatsApp chat with the number. */
  whatsappChat: string;
  /** Said by a phone field when the number is not a whole number of its country. */
  invalidPhone: string;
  /** The names of the buttons of a number field that add one step and take one away. */
  increase: string;
  decrease: string;
  /** Said by a number field when what is typed is not a number. */
  invalidNumber: string;
  /** Said by a number field whose value is outside its limits. `min` and `max` are written. */
  numberRange: (min: string | undefined, max: string | undefined) => string;
  /** Said politely when a drag on a scrub input ends: "Set to 42". `text` is the written value. */
  scrubSet: (text: string) => string;
  /** Said politely when Escape cancels a drag on a scrub input: "Back to 42". */
  scrubCanceled: (text: string) => string;
  /** The name of the button of a password field that shows or hides what is typed. */
  showPassword: string;
  /** Said by a password field while Caps Lock is on. */
  capsLockOn: string;
  /** Code block: the copy button, what is said after it, the header and the button that opens it. */
  codeCopy: string;
  codeCopied: string;
  codeCopyFailed: string;
  codeCopyAdded: string;
  codeCopiedAdded: string;
  codeSource: string;
  codeLabel: (name: string) => string;
  codeShowAll: (lines: number) => string;
  codeShowLess: string;
  codeFold: string;
  codeUnfold: string;
  codeDownload: string;
  codeWrap: string;
  codeWriting: string;
  codeReady: string;
  codePackageManager: string;
  codePrompt: string;
  codeAdded: string;
  codeRemoved: string;
  /** The names of the buttons that write a random password and copy the one in the field. */
  generatePassword: string;
  copyPassword: string;
  copiedPassword: string;
  /** The name of the meter of how strong a password is, and the word for each level, weakest first. */
  passwordStrength: string;
  strengthLevels: [string, string, string, string];
  /** Said by a password field when it matches, or does not match, the one it is to repeat. */
  passwordMatches: string;
  passwordMismatch: string;
  /** Said by a password field whose strength is below the one asked for, and one whose rules are not all met. */
  passwordWeak: string;
  passwordRules: string;
  /** The name of the list of rules, the rules themselves, and how a screen reader hears each one. */
  passwordRequirements: string;
  ruleLength: (count: number) => string;
  ruleLower: string;
  ruleUpper: string;
  ruleNumber: string;
  ruleSymbol: string;
  ruleMet: string;
  ruleUnmet: string;
  /** The name of a code field when it has no other, and what it says about sending the code again. */
  verificationCode: string;
  resendCode: string;
  resendIn: (time: string) => string;
  dateLabel: string;
  timeLabel: string;
  startDate: string;
  endDate: string;
  chooseDate: string;
  clearDate: string;
  calendarLabel: string;
  previousMonth: string;
  nextMonth: string;
  monthLabel: string;
  yearLabel: string;
  dayUnit: string;
  monthUnit: string;
  yearUnit: string;
  invalidDate: string;
  dateUnavailable: string;
  dateNotAllowed: string;
  /** The names of the two groups of a Slot picker, and of its buttons that page through the days. */
  slotDays: string;
  /** `date` arrives written out, "Wednesday 16 December 2026". */
  slotTimes: (date: string) => string;
  earlierDays: string;
  laterDays: string;
  /** What shows in place of the times while no day is chosen. */
  slotChooseDay: string;
  /** What shows when there is no day to choose from. */
  slotNoDays: string;
  /** How many places a time has left. */
  slotsAvailable: (n: number) => string;
  slotFull: string;
  /** What a screen reader hears for a Carousel: what it is, what a slide is, and where a slide is. */
  carouselRole: string;
  carouselSlideRole: string;
  carouselSlide: (n: number, total: number) => string;
  carouselPrevious: string;
  carouselNext: string;
  /** The play toggle, named by what pressing it does. */
  carouselPlay: string;
  carouselPause: string;
  /** The name of the indicators, and of one of them. */
  carouselIndicators: string;
  carouselGoTo: (n: number) => string;
  /** The name of a Pagination that has no `aria-label` of its own. */
  paginationLabel: string;
  /** The names of the four steps, which a screen reader hears whether or not the step shows text. */
  paginationPrevious: string;
  paginationNext: string;
  paginationFirst: string;
  paginationLast: string;
  /** The text a step shows when it is asked to show text. */
  paginationPreviousText: string;
  paginationNextText: string;
  paginationFirstText: string;
  paginationLastText: string;
  /** The name of a page link. `n` is the page, already written in the digits of the page. */
  paginationPage: (n: string) => string;
  /** "Page 3 of 10": the compact form, and what a screen reader is told after the page changes. */
  paginationStatus: (page: string, count: string) => string;
  /** "Showing 21–30 of 245". The three numbers are already written. */
  paginationSummary: (from: string, to: string, total: string) => string;
  paginationNoItems: string;
  /** The label of the field that sets how many items a page holds. */
  paginationPageSize: string;
  /** The label of the field that goes to a page, and the name of its button. */
  paginationGoto: string;
  paginationGotoSubmit: string;
  /** The name of an ellipsis that jumps. `n` is the page it goes to. */
  paginationJump: (n: string) => string;
  /** The name of a Breadcrumb that has no `aria-label` of its own. */
  breadcrumbLabel: string;
  /** The name of the button that opens the hidden part of a collapsed path. */
  breadcrumbShowHidden: string;
  /** What a screen reader hears for a gap that cannot be opened. */
  breadcrumbMore: string;
  /** What a screen reader hears for the thumbs of a range Slider. */
  sliderMinimum: string;
  sliderMaximum: string;
  /** What a screen reader hears for the two handles of the strip look, which picks a range of something. */
  sliderRangeStart: string;
  sliderRangeEnd: string;
  sliderThumb: (n: number, total: number) => string;
  /** What a Slider warns when a `variant` is asked of what it cannot draw: an upright inline, strip or ruler, a strip that is not a pair of thumbs, a range ruler, or children. */
  sliderLookFallback: string;
  meterNeedsName: string;
  /** The name of a Countdown that has no `label` of its own. */
  countdownLabel: string;
  /** Shown in place of the digits at zero, and said once when the countdown ends. */
  countdownComplete: string;
  /** Written before the digits of a countdown that has passed zero and counts up. */
  countdownOvertime: string;
  /** What a Countdown warns when it has neither a `to` nor a `duration`. */
  countdownNeedsTarget: string;
  /** The title of a unit's column: "Days", or "d" in the short style. */
  countdownUnit: (
    unit: "days" | "hours" | "minutes" | "seconds",
    style: "long" | "short",
  ) => string;
  /** A count of one unit as words: "3 hours", with the noun in its right form for the number. */
  countdownCount: (unit: "days" | "hours" | "minutes" | "seconds", n: number) => string;
  /** Joins counts into one phrase: "3 hours and 4 minutes". */
  countdownJoin: (items: string[]) => string;
  /** What is read for a time that is left: "3 hours and 4 minutes remaining". */
  countdownRemaining: (text: string) => string;
  /** What is read for a time that is past: "Overdue by 2 minutes". */
  countdownOverdue: (text: string) => string;
  /** The name of one score of a Rating, for its radios: "4 of 5 stars". */
  ratingStars: (value: number, max: number) => string;
  /** The name of a read-only Rating, which shows a score as one image: "Rated 4.5 out of 5". */
  ratingReadOnly: (value: number, max: number) => string;
  /** The score written beside the stars, with the maximum: "4.5 of 5". */
  ratingOutOf: (value: number, max: number) => string;
  /** The number of ratings an average comes from: "1,284 ratings". */
  ratingCount: (n: number) => string;
  ratingNeedsName: string;
  /** The Signature Pad: its name, its two states, the hint on the baseline and the buttons. */
  signatureLabel: string;
  signatureNone: string;
  signatureSigned: string;
  signatureHint: string;
  signatureUndo: string;
  signatureRedo: string;
  signatureClear: string;
  signatureInkGroup: string;
  signatureInkInk: string;
  signatureInkBlue: string;
  signatureInkViolet: string;
  signatureInkRed: string;
  signatureWidthGroup: string;
  signatureWidthFine: string;
  signatureWidthMedium: string;
  signatureWidthBold: string;
  signatureSavePng: string;
  signatureSaveSvg: string;
  /** The keys of the pad, read out when it is focused. */
  signatureKeys: string;
  signatureAdded: string;
  signatureCleared: string;
  signatureUndone: string;
  signatureRedone: string;
  signatureRequired: string;
  signatureTypeInstead: string;
  signatureDrawInstead: string;
  signatureTypeLabel: string;
  signatureTypePlaceholder: string;
  waterfallNeedsName: string;
  /** The header of the column that names each span in a Waterfall. */
  waterfallName: string;
  /** What a screen reader hears as the name of a Waterfall's time column. */
  waterfallTimeline: string;
  /** What a Waterfall without spans says. */
  waterfallEmpty: string;
  /** What a screen reader hears for a span's bar. `start` and `duration` are already formatted. */
  waterfallBarLabel: (start: string, duration: string) => string;
  timelineNeedsName: string;
  /** What a screen reader hears after the title of a Timeline event that has a status, in parentheses. */
  timelineStatus: (status: "complete" | "current" | "upcoming") => string;
  treeNeedsName: string;
  /** What a Tree says when a branch starts loading its children. `label` is the branch's text. */
  treeLoading: (label: string) => string;
  /** What a Tree says when a branch's children did not load. */
  treeLoadFailed: (label: string) => string;
  /** What a Tree says, on Apple platforms, when a branch opens. */
  treeExpanded: string;
  /** What a Tree says, on Apple platforms, when a branch closes. */
  treeCollapsed: string;
  /** The name of the Scroll Area button that brings the view back to the end of its content. */
  scrollAreaToEnd: string;
  /** The name of the button a Popover shows in its corner with `showClose`. */
  popoverClose: string;
  /** What a Popover warns when a part of a press popover is used in a `trigger="hover"` one. */
  popoverHoverPreview: string;
  /** The name of a Menubar that has no `aria-label` of its own. */
  menubar: string;
  navigationMenu: string;
  /** What screen readers hear once a Menu item's action has been running for a second. */
  menuPending: string;
  /** The name of the search field of a Command that has no `aria-label` of its own. */
  commandSearch: string;
  /** The placeholder of a Command's search field, unless it is given one. */
  commandPlaceholder: string;
  /** The name of the dialog a CommandDialog shows, read by screen readers and not drawn. */
  commandPalette: string;
  /** What screen readers hear once a command's action has been running for a second. */
  commandPending: string;
  /** What a Command's status line says when the results could not be loaded. */
  commandError: string;
  /** The name of the row that lists the pages a Command has open. */
  commandPages: string;
  /** What screen readers hear once a TriggerMenu choice has been running for a second. */
  triggerMenuPending: string;
  /** What a TriggerMenu's status line says when the suggestions could not be loaded. */
  triggerMenuError: string;
  /** What a TriggerMenu's status line says beside the number of suggestions: how to choose one. */
  triggerMenuKeys: string;
  /** What screen readers hear when a mention is refused because the text holds the most it may. `{n}` is the limit. */
  mentionLimit: string;
  /** What screen readers hear when someone is mentioned twice and the second one is refused. `{name}` is the label. */
  mentionDuplicate: string;
  /** What a screen reader says after the label of a mention, unless its trigger says what kind it is. */
  mentionKind: string;
  /** The line at the end of a suggestion that is already in the text. */
  mentionAdded: string;
  /** The line at the end of a suggestion that cannot be chosen because the text holds the most mentions it may. */
  mentionFull: string;
  /** The name of the button a Dialog shows in its corner with `showClose`. */
  dialogClose: string;
  /** The name of the region that holds the toasts, a landmark while there are any. */
  toastRegion: string;
  /** The name of the button that closes a toast and has no text of its own. */
  toastClose: string;
  /** What screen readers hear once a toast's button has been working for a second. */
  toastPending: string;
  /** The name of the region that holds the undo toast, a landmark while there is one. */
  undoToastRegion: string;
  /** The Undo button, and what it says while the undo is running. */
  undoToastUndo: string;
  undoToastUndoing: string;
  /** What was removed, counted: "1 item", "3 items". */
  undoToastItems: (n: number) => string;
  /** What was done to it, for a built-in kind (delete, archive, move, remove) or any other: "3 items deleted". */
  undoToastDone: (kind: string, items: string) => string;
  /** Several of those in one line, for a batch of different kinds: "1 item archived and 2 items deleted". */
  undoToastJoin: (parts: string[]) => string;
  /** What the toast says once Undo has put the rows back. */
  undoToastRestored: (items: string) => string;
  /** What the toast says when an undo failed and the rows are still removed. */
  undoToastUndoFailed: string;
  /** What the toast says when the action could not be finished and the rows came back. */
  undoToastCommitFailed: string;
  /** What a screen reader hears of the time left, once, when the window opens or refills. */
  undoToastWithin: (seconds: number) => string;
  /** What a screen reader hears of the shortcut. `keys` is the shortcut as written for the platform. */
  undoToastShortcut: (keys: string) => string;
  /** The name of the button that closes an alert and has no text of its own. */
  alertClose: string;
  /** Said before an alert's text so its tone is not carried by color alone. Neutral has none. */
  alertInfo: string;
  alertSuccess: string;
  alertWarning: string;
  alertDestructive: string;
  /** The wording of each ready-made Empty State: the headline and the one-sentence reason. */
  emptyStateNoResultsTitle: string;
  emptyStateNoResultsDescription: string;
  emptyStateNoDataTitle: string;
  emptyStateNoDataDescription: string;
  emptyStateErrorTitle: string;
  emptyStateErrorDescription: string;
  emptyStateOfflineTitle: string;
  emptyStateOfflineDescription: string;
  emptyStateNoAccessTitle: string;
  emptyStateNoAccessDescription: string;
  emptyStateFirstUseTitle: string;
  emptyStateFirstUseDescription: string;
  /** The name of the button of an Inline Edit: `{label}` is its label and `{value}` its text. */
  inlineEditName: string;
  /** The same for an Inline Edit with no label. */
  inlineEditNameUnlabeled: string;
  /** What a screen reader hears for an Inline Edit that has no text yet. */
  inlineEditEmpty: string;
  /** The save button of an Inline Edit. */
  inlineEditSave: string;
  /** The cancel button of an Inline Edit. */
  inlineEditCancel: string;
  /** Said while an Inline Edit saves. */
  inlineEditSaving: string;
  /** Said when an Inline Edit has saved. */
  inlineEditSaved: string;
  /** Said when an edit is canceled and the previous text is back. */
  inlineEditCanceled: string;
  /** What a failed save says when the error has no message of its own. */
  inlineEditSaveFailed: string;
  /** Said when an optimistic save failed and the previous text was put back. */
  inlineEditRolledBack: string;
  /** The retry button after a save that failed. */
  inlineEditRetry: string;
  /** A development warning: the button and the field of an Inline Edit need a name. */
  inlineEditNeedsLabel: string;
  /** The name of an announcement bar's region, which several bars on a page can each replace. */
  announcementRegion: string;
  /** The name of the button that closes an announcement bar. */
  announcementClose: string;
  announcementPrevious: string;
  announcementNext: string;
  /** What pressing the toggle does: it stops the announcements from rotating, or starts them again. */
  announcementPause: string;
  announcementPlay: string;
  /** Said before the text of a bar that is not neutral, so its tone is not carried by color alone. */
  announcementInfo: string;
  announcementSuccess: string;
  announcementWarning: string;
  announcementDestructive: string;
  /** The name of a marquee, a row of items that moves by itself, which says that it moves. */
  marqueeRegion: string;
  /** What pressing the toggle does: it stops the row from moving, or starts it again. */
  marqueePause: string;
  marqueePlay: string;
  /** What a screen reader says for each key of a Kbd, by the canonical key name. */
  kbdKeys: {
    command: string;
    windows: string;
    control: string;
    option: string;
    alt: string;
    shift: string;
    enter: string;
    escape: string;
    tab: string;
    space: string;
    backspace: string;
    delete: string;
    arrowUp: string;
    arrowDown: string;
    arrowLeft: string;
    arrowRight: string;
    pageUp: string;
    pageDown: string;
    home: string;
    end: string;
    capsLock: string;
    plus: string;
  };
  /** The word between the steps of a key sequence, as in "G then I". */
  kbdThen: string;
  /** The name of a Resizable handle that was not given one of its own. */
  resizableHandle: string;
  /** The name of the button a Drawer shows in its corner with `showClose`. */
  drawerClose: string;
  /** The name of the handle a Drawer shows with `handle="button"`, which steps through its snap points. */
  drawerHandle: string;
  /** What screen readers hear once a Drawer's Close action has been running for a second. */
  drawerPending: string;
  /** The name of an Image cropper that has no label of its own. */
  imageCropper: string;
  /** The name of the crop area, a slider the arrow keys move. */
  imageCropperSelection: string;
  /** What a screen reader hears for the size and place of the crop area, in image pixels. */
  imageCropperSelectionValue: (crop: {
    width: number;
    height: number;
    x: number;
    y: number;
  }) => string;
  /** What a screen reader hears for the size of the crop on a resize handle, in image pixels. */
  imageCropperHandleValue: (crop: { width: number; height: number }) => string;
  /** The role a screen reader hears for the crop area and for a resize handle, after their names. */
  imageCropperSelectionRole: string;
  imageCropperHandleRole: string;
  /** The name of each resize handle, by the edge or corner of the picture it sits on. */
  imageCropperHandle: Record<"n" | "e" | "s" | "w" | "ne" | "nw" | "se" | "sw", string>;
  imageCropperZoom: string;
  imageCropperZoomIn: string;
  imageCropperZoomOut: string;
  imageCropperRotate: string;
  imageCropperRotateBack: string;
  imageCropperFlipHorizontal: string;
  imageCropperFlipVertical: string;
  imageCropperReset: string;
  /** The text of the button that cuts the crop out of the image. */
  imageCropperSave: string;
  /** The name of the list of aspect ratios, and its entry for no fixed ratio. */
  imageCropperRatios: string;
  imageCropperRatioFree: string;
  imageCropperError: string;
  imageCropperChoose: string;
  imageCropperEmpty: string;
  /** The name of a Color picker that has no label of its own. */
  colorPicker: string;
  /** The name of a color channel, in a number input, a slider or the spoken value of the area. */
  colorChannel: Record<
    | "hue"
    | "saturation"
    | "brightness"
    | "lightness"
    | "chroma"
    | "red"
    | "green"
    | "blue"
    | "alpha",
    string
  >;
  /** The name of the area that edits two channels at once. */
  colorArea: string;
  colorAreaRole: string;
  /** The spoken value of the area's thumb: its two channels and where each stands. */
  colorAreaValue: (x: string, y: string) => string;
  /** The name of the text field that reads any CSS color. */
  colorInput: string;
  /** The name of the button that picks a color from the screen. */
  colorEyeDropper: string;
  /** The name of the button that closes a popover Color picker once the color is chosen. */
  colorDone: string;
  /** The name of the list of preset colors. */
  colorPresets: string;
  /** The name of the list of colors a person saved. */
  colorSaved: string;
  /** The names of the button that saves the color, and of the one that takes it back out. */
  colorSave: string;
  colorUnsave: string;
  /** The name of the button that changes the format the color is written in, and where it stands. */
  colorFormat: (format: string) => string;
  /** What a contrast readout says: the ratio, the grade it earns, and what it was measured against. */
  colorContrast: (ratio: string, grade: string) => string;
  colorContrastAgainst: string;
  colorGrade: Record<"aaa" | "aa" | "aaLarge" | "fail", string>;
  /** What a Heatmap says for a cell that has no value. */
  heatmapNoData: string;
  /** The low end of a Heatmap's legend. */
  heatmapLess: string;
  /** Words of the Rich Text Editor. */
  richText: {
    /** The name of the editing surface when the page gives it none. */
    label: string;
    placeholder: string;
    /** The name of the toolbar. */
    toolbar: string;
    loading: string;
    tools: Record<
      | "undo"
      | "redo"
      | "block"
      | "bold"
      | "italic"
      | "underline"
      | "strike"
      | "code"
      | "subscript"
      | "superscript"
      | "link"
      | "bulletList"
      | "orderedList"
      | "taskList"
      | "outdent"
      | "indent"
      | "blockquote"
      | "codeBlock"
      | "horizontalRule"
      | "align"
      | "direction"
      | "image"
      | "table"
      | "clear",
      string
    >;
    blocks: Record<"paragraph" | "heading1" | "heading2" | "heading3" | "heading4", string>;
    alignments: Record<"start" | "center" | "end" | "justify", string>;
    directions: Record<"ltr" | "rtl" | "auto", string>;
    table: Record<
      "insert" | "rowAfter" | "columnAfter" | "deleteRow" | "deleteColumn" | "headerRow" | "delete",
      string
    >;
    link: {
      title: string;
      address: string;
      text: string;
      placeholder: string;
      apply: string;
      remove: string;
      added: string;
      removed: string;
      problems: Record<"empty" | "invalid" | "protocol", string>;
    };
    image: {
      title: string;
      address: string;
      alt: string;
      insert: string;
      upload: string;
      uploading: string;
      failed: string;
      invalid: string;
      added: string;
    };
    /** What is said after a toggle: `name` is the tool. */
    on: (name: string) => string;
    off: (name: string) => string;
    words: (count: number) => string;
    characters: (count: number) => string;
    /** The counter of a editor with a limit: the count and the most it takes. */
    limit: (count: number, max: number) => string;
    limitReached: string;
    /** The hint on an empty line while the caret is in it, which says how to open the block menu. */
    blockHint: string;
    /** The block menu that opens on `/`: its name, and what it says when nothing matches. */
    slash: { label: string; empty: string };
    /** The name of the toolbar that floats over a selection. */
    selectionToolbar: string;
  };
  /** The high end of a Heatmap's legend. */
  heatmapMore: string;
  /** The name of a quarter above its block, `n` from 1 to 4. */
  heatmapQuarter: (n: number) => string;
  /** What a Heatmap says while its data is on the way. */
  heatmapLoading: string;
  /** What a chart says while its data is on the way. */
  chartLoading: string;
  /** What a chart says when it has no rows. */
  chartNoData: string;
  /** What a chart says for a point that has no value. */
  /** Under the first notes of a tooltip, when there are more. */
  chartMoreNotes: (count: number) => string;
  chartNoValue: string;
  /** The word that names a chart to a screen reader, as its role description. */
  chartRoleDescription: string;
  /** The caption of the hidden table that holds a chart's data. */
  chartDataTableCaption: string;
  /** The name of a column of totals that has no heading of its own. */
  chartTotal: string;
  /** The one line that sums up a chart for a screen reader: what it is, how much it holds and the span it covers. */
  chartSummary: (name: string, series: number, points: number, from: string, to: string) => string;
  /** How to move through a chart with the keyboard. */
  chartKeyboardHint: string;
  /** What is announced when a point becomes the active one: its name, its place among all and its values. */
  chartPointAnnouncement: (
    label: string,
    position: number,
    total: number,
    values: string,
  ) => string;
  /** The name of the group of toggles that show and hide the series of a chart. */
  chartLegendLabel: string;
  /** Pie chart: the name of a pie and of a donut, the one-line summary, how to move with the keyboard, the words of its data table and the label of the total in the center. */
  pieChartName: string;
  donutChartName: string;
  pieChartSummary: (name: string, slices: number, total: string) => string;
  pieChartHint: string;
  pieChartSlice: string;
  pieChartValue: string;
  pieChartShare: string;
  pieChartTotal: string;
  pieChartNeedsName: string;
  /** What is announced when a range of points is selected. */
  chartSelectionAnnouncement: (from: string, to: string) => string;
  /** What is announced when the selected range is cleared. */
  chartSelectionCleared: string;
  /** The name of the range brush that picks the part of a chart that is shown. */
  chartBrushLabel: string;
  /** The name of the handle at the start of a brush's range. */
  chartBrushStart: string;
  /** The name of the handle at the end of a brush's range. */
  chartBrushEnd: string;
  /** What a brush says its range is, from one end to the other. */
  chartBrushRange: (from: string, to: string) => string;
  /** The name of a Line Chart, for a screen reader. */
  lineChartName: string;
  /** What a Line Chart says about a series that has been hidden, by name. */
  lineChartHidden: (name: string) => string;
  chartProfit: string;
  chartLoss: string;
  chartProfitLoss: string;
  /** Bar chart: what a screen reader is told about the chart, and the words of its data table. */
  barChartName: string;
  barChartHint: string;
  barChartCategory: string;
  barChartTotal: string;
  barChartRange: (low: string, high: string) => string;
  barChartNeedsName: string;
  /** Radial chart and Ring chart: what a screen reader is told about the chart, and the words of its data table. */
  radialChartName: string;
  radialChartHint: string;
  radialChartCategory: string;
  radialChartTotal: string;
  radialChartNeedsName: string;
  ringChartName: string;
  ringChartHint: string;
  ringChartSummary: (rings: number) => string;
  ringChartLabel: string;
  ringChartValue: string;
  ringChartMaximum: string;
  ringChartProgress: string;
  ringChartTotal: string;
  ringChartNeedsName: string;
  /** Gauge: the name of one with no name or label, and the label under a figure that has none. */
  gaugeChartName: string;
  gaugeChartTotal: string;
  /** The figure of a gauge with the words under it, when those are not its name already. */
  gaugeChartFigure: (label: string, figure: string) => string;
  /** The figure and how far along the scale the gauge is filled. */
  gaugeChartReading: (figure: string, percent: string) => string;
  /** The reading with the zone the value is in, counted from the start of the scale. */
  gaugeChartInZone: (reading: string, zone: number, zones: number) => string;
  /** The ranges of the zones, already joined, and one range. */
  gaugeChartZones: (ranges: string) => string;
  gaugeChartZoneRange: (from: string, to: string) => string;
  gaugeChartNeedsName: string;
  /** The name of an area chart in the one-line summary a screen reader is given. */
  areaChartName: (kind: "area" | "stacked" | "percent") => string;
  /** Radar chart: the one line a screen reader is given, what the chart holds, and how to move through it. */
  radarChartSummary: (series: number, metrics: number) => string;
  radarChartHint: string;
  radarChartNeedsName: string;
  /** Sankey chart: what a screen reader is told about the chart, and the words of its data table and tooltip. */
  sankeyChartName: string;
  sankeyChartSummary: (nodes: number, links: number) => string;
  sankeyChartHint: string;
  sankeyChartNeedsName: string;
  sunburstChartName: (root: string) => string;
  sunburstChartSummary: (segments: number, rings: number, total: string) => string;
  sunburstChartHint: string;
  sunburstHintRoot: string;
  sunburstHintZoomed: string;
  sunburstDrillPath: (chart: string) => string;
  sunburstShowing: (name: string) => string;
  sunburstShare: (percent: string) => string;
  sunburstLevel: (level: number) => string;
  sunburstParts: (parts: number) => string;
  sunburstTableSegment: string;
  sunburstTableLevel: string;
  sunburstTableValue: string;
  sunburstTableShare: string;
  sankeyTableSource: string;
  sankeyTableTarget: string;
  sankeyTableValue: string;
  /** The row of a node's tooltip, and the row of a flow's. */
  sankeySessions: string;
  sankeyFlow: string;
  /** The figure written under a node's name: its count, formatted, and the number it is for the noun's form. */
  sankeyNodeValue: (formatted: string, count: number) => string;
  /** The name of a flow: where it leaves and where it enters, with an arrow that points along the reading direction. */
  sankeyLinkTitle: (source: string, target: string) => string;
  funnelChartSummary: (stages: number) => string;
  funnelChartHint: string;
  funnelChartNeedsName: string;
  funnelChartStage: string;
  funnelChartValue: string;
  funnelChartShare: string;
  /** Heatmap chart: the words of a day, what a screen reader is told about the chart, and its data table. */
  heatmapChartDate: (month: string, day: number, year: number) => string;
  heatmapChartContributions: (formatted: string, count: number) => string;
  heatmapChartSummary: (days: number, total: string) => string;
  heatmapChartHint: string;
  heatmapChartNeedsName: string;
  /** The color step of a day, from 0 to 4, said so that color is never the only signal. */
  heatmapChartLevel: (level: number, top: number) => string;
  heatmapChartAnnouncement: (
    weekday: string,
    date: string,
    contributions: string,
    level: string,
  ) => string;
  heatmapChartDateColumn: string;
  heatmapChartCountColumn: string;
  heatmapChartValueColumn: string;
  /** Choropleth chart: the words of the map, its controls, its tooltip and what is read out. */
  choroplethChartRoleDescription: string;
  choroplethChartSummary: (count: number, formatted: string) => string;
  choroplethChartHint: string;
  choroplethChartZoomHint: string;
  choroplethChartFocusHint: string;
  choroplethChartNeedsName: string;
  choroplethChartValue: string;
  choroplethChartLocation: string;
  choroplethChartRegionColumn: string;
  choroplethChartFeature: (number: string) => string;
  choroplethChartMarkerColumn: string;
  choroplethChartZoomIn: string;
  choroplethChartZoomOut: string;
  choroplethChartZoomReset: string;
  choroplethChartZoomControls: string;
  choroplethChartZoomLevel: (percent: string) => string;
  choroplethChartFocused: (name: string) => string;
  choroplethChartOverview: string;
  /** Names that differ from the ones the browser writes for a region code. */
  choroplethChartRegionNames: Readonly<Record<string, string>>;
  dateBefore: (date: string) => string;
  dateAfter: (date: string) => string;
  timeBefore: (time: string) => string;
  timeAfter: (time: string) => string;
  datePresets: string;
  presetToday: string;
  presetTomorrow: string;
  presetYesterday: string;
  presetNextWeek: string;
  presetLast7Days: string;
  presetLast30Days: string;
  presetThisMonth: string;
  presetLastMonth: string;
  /** What a select shows while nothing is chosen. */
  selectPlaceholder: string;
  /** Shown in a list when nothing matches, and said when the search finds none. */
  noResults: string;
  /** How many results the search found; `{n}` is the count. */
  resultsCount: string;
  /** The heading over the recent searches an Expanding Search offers before anything is typed. */
  expandingSearchRecent: string;
  /** The name of the list of results of an Expanding Search. */
  expandingSearchResults: string;
  /** The tip under "No results" in an Expanding Search. */
  expandingSearchEmptyHint: string;
  /** Shown in the list of an Expanding Search whose results failed to load. */
  expandingSearchError: string;
  /** The row of a multiple select that chooses every item. */
  selectAll: string;
  /** The name of the button of a select that empties the choice. */
  clearSelection: string;
  /** What a multiple select writes for the choices it does not name; `{n}` is how many. */
  selectedMore: string;
  createOption: string;
  removeChip: string;
  showOptions: string;
  /** Said when a choice is taken out of a multiple select; `{label}` is its name. */
  selectRemoved: string;
  /** Said when a Morph Select takes a choice; `{label}` is its name. */
  morphSelectChosen: string;
  /** The name of the list of addresses an email Input suggests. */
  emailSuggestions: string;
  /** The name of the list of words a text Input suggests. */
  inputSuggestions: string;
  /** The name of a Tag Input when it has no label of its own. */
  tagInputLabel: string;
  /** Said when a tag is added; `{label}` is its text. */
  tagAdded: string;
  /** Said when several tags are added at once, from a paste; `{n}` is how many. */
  tagsAdded: string;
  /** Said when a tag is removed; `{label}` is its text. */
  tagRemoved: string;
  /** Said when every tag is removed with the clear button. */
  tagsCleared: string;
  /** Said when a tag is refused because it is already there; `{label}` is its text. */
  tagDuplicate: string;
  /** Said when a tag is refused or marked because it is not valid; `{label}` is its text. */
  tagInvalid: string;
  /** Said when a tag is refused because it is not one of the suggestions; `{label}` is its text. */
  tagNotListed: string;
  /** Said when no more tags can be added; `{max}` is the limit. */
  tagLimitReached: string;
  /** The name of the button that shows the tags a collapsed Tag Input hides; `{n}` is how many. */
  tagsHiddenMore: string;
  /** What a Tag Input shows for the option that adds the typed text; `{label}` is the text. */
  tagCreate: string;
  /** The placeholder of a Tag Input. */
  tagInputPlaceholder: string;
  /** The hint a screen reader gets after the name of a Tag Input. */
  tagInputHint: string;
  tooltipPlainText: string;
  controlNeedsLabel: string;
  /** The marker after the label of an optional field, with its brackets. */
  fieldOptional: string;
  fileDropzone: FileDropzoneMessages;
  fieldErrors: FieldErrors;
  /** The words of the Gantt chart. */
  ganttChartNeedsName: string;
  ganttToday: string;
  ganttTodayBack: (label: string) => string;
  ganttTodayShow: (label: string, period: string) => string;
  ganttTodayHide: (label: string, period: string) => string;
  ganttPreviousWeek: string;
  ganttScaleLabel: string;
  ganttWeek: string;
  ganttMonth: string;
  ganttRange: (from: string, to: string) => string;
  ganttFrom: (date: string) => string;
  ganttDay: (day: string, month: string) => string;
  ganttWeekday: (weekday: string, date: string) => string;
  ganttWeekdayDay: (weekday: string, day: string) => string;
  ganttActive: string;
  ganttOpenEnded: string;
  ganttPercent: (percent: number) => string;
  ganttRemoveDependency: string;
  ganttDragDependency: string;
  ganttTaskColumn: string;
  ganttStatusColumn: string;
  ganttStartColumn: string;
  ganttEndColumn: string;
  ganttProgressColumn: string;
  ganttDependsColumn: string;
  ganttSummary: (tasks: number, from: string, to: string) => string;
  ganttKeyboardHint: string;
  ganttAnnouncement: (
    name: string,
    kind: string,
    start: string,
    end: string | null,
    percent: number | null,
    selected: boolean,
  ) => string;
  ganttSelected: (name: string) => string;
  ganttTableWindow: (from: number, to: number, total: number) => string;
  table: TableMessages;
  trace: TraceMessages;
  markdown: MarkdownMessages;
  message: MessageMessages;
  bubble: BubbleMessages;
  messageScroller: MessageScrollerMessages;
  promptInput: PromptInputMessages;
  attachment: AttachmentMessages;
  reasoning: ReasoningMessages;
  tool: ToolMessages;
  confirmation: ConfirmationMessages;
  plan: PlanMessages;
  terminal: TerminalMessages;
  stackTrace: StackTraceMessages;
  context: ContextMessages;
  citation: CitationMessages;
  suggestions: SuggestionsMessages;
  modelPicker: ModelPickerMessages;
  question: QuestionMessages;
  voice: VoiceMessages;
  voiceNote: VoiceNoteMessages;
  agentStatus: AgentStatusMessages;
  activity: ActivityMessages;
  diffReview: DiffReviewMessages;
};

export type MessageKey = keyof Messages;
/** The keys whose value is a plain string, which a warning can print. */
export type TextKey = {
  [Key in MessageKey]: Messages[Key] extends string ? Key : never;
}[MessageKey];

// Numbers are written with Western digits in both languages, through Intl, so a count reads the
// same on a page in Arabic as in English. The plural category decides the form of the noun.
const count = (locale: "ar" | "en") => {
  const rules = new Intl.PluralRules(locale);
  const format = new Intl.NumberFormat(`${locale}-u-nu-latn`);
  return { category: (n: number) => rules.select(n), format: (n: number) => format.format(n) };
};

const arCount = count("ar");
const enCount = count("en");

// "1 frame", "12 frames", with the Arabic forms of one, two, three to ten, and eleven and more.
const enFrames = (n: number) => `${enCount.format(n)} ${n === 1 ? "frame" : "frames"}`;
// `object` is for a noun that is the object of a verb ("show two frames"), where two is "إطارين".
const arFrames = (n: number, object = false) => {
  const category = arCount.category(n);
  if (category === "one") return "إطار واحد";
  if (category === "two") return object ? "إطارين" : "إطاران";
  if (category === "few") return `${arCount.format(n)} إطارات`;
  return `${arCount.format(n)} إطارًا`;
};

// "Source", "3 sources", with the Arabic forms of one, two, three to ten, and eleven and more.
const enSources = (n: number) => (n === 1 ? "Source" : `${enCount.format(n)} sources`);
const arSources = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "مصدر";
  if (category === "two") return "مصدران";
  if (category === "few") return `${arCount.format(n)} مصادر`;
  return `${arCount.format(n)} مصدرًا`;
};

// "1 task", "3 tasks", with the Arabic forms of one, two, three to ten, and eleven and more.
const enTasks = (n: number) => `${enCount.format(n)} ${n === 1 ? "task" : "tasks"}`;
const arTasks = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "مهمة واحدة";
  if (category === "two") return "مهمتان";
  if (category === "few") return `${arCount.format(n)} مهام`;
  return `${arCount.format(n)} مهمة`;
};

// "1 file", "3 files". The Arabic noun has a form for one, for two, for three to ten, and for
// eleven and more.
const enFiles = (n: number) => `${enCount.format(n)} ${n === 1 ? "file" : "files"}`;
const arFiles = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "ملف واحد";
  if (category === "two") return "ملفان";
  if (category === "few") return `${arCount.format(n)} ملفات`;
  return `${arCount.format(n)} ملفًا`;
};
// "1 item", "3 items", and the Arabic forms of the noun, which has one for each of one, two, three to
// ten, and eleven and more. The same forms serve after a verb and after "restored".
const enItems = (n: number) => `${enCount.format(n)} ${n === 1 ? "item" : "items"}`;
const arItems = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "عنصر واحد";
  if (category === "two") return "عنصرين";
  if (category === "few") return `${arCount.format(n)} عناصر`;
  return `${arCount.format(n)} عنصرًا`;
};
const enUndoVerbs: Record<string, string> = {
  delete: "deleted",
  archive: "archived",
  move: "moved",
  remove: "removed",
};
const arUndoVerbs: Record<string, string> = {
  delete: "تم حذف",
  archive: "تمت أرشفة",
  move: "تم نقل",
  remove: "تمت إزالة",
};
const enUndoJoin = (parts: string[]) =>
  new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(parts);
// Arabic joins with a comma and a conjunction that attaches to the next word.
const arUndoJoin = (parts: string[]) =>
  parts.length < 2
    ? parts.join("")
    : `${parts.slice(0, -1).join("، ")} و${parts[parts.length - 1]}`;
const enSeconds = (n: number) => `${enCount.format(n)} ${n === 1 ? "second" : "seconds"}`;
const arSeconds = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "ثانية واحدة";
  if (category === "two") return "ثانيتان";
  if (category === "few") return `${arCount.format(n)} ثوانٍ`;
  return `${arCount.format(n)} ثانية`;
};
// "1 point", "3 points", and the Arabic forms of the nouns a chart counts, which have one for each of
// one, two, three to ten, and eleven and more.
const arPoints = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "نقطة واحدة";
  if (category === "two") return "نقطتان";
  if (category === "few") return `${arCount.format(n)} نقاط`;
  return `${arCount.format(n)} نقطة`;
};
const arSeries = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "سلسلة واحدة";
  if (category === "two") return "سلسلتان";
  if (category === "few") return `${arCount.format(n)} سلاسل`;
  return `${arCount.format(n)} سلسلة`;
};
const arSlices = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "شريحة واحدة";
  if (category === "two") return "شريحتان";
  if (category === "few") return `${arCount.format(n)} شرائح`;
  return `${arCount.format(n)} شريحة`;
};
const arMetrics = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "مقياس واحد";
  if (category === "two") return "مقياسين";
  if (category === "few") return `${arCount.format(n)} مقاييس`;
  return `${arCount.format(n)} مقياسًا`;
};
// The nouns of a Sankey chart: its nodes, its flows and the sessions that flow.
const enNodes = (n: number) => `${enCount.format(n)} ${n === 1 ? "node" : "nodes"}`;
const enFlows = (n: number) => `${enCount.format(n)} ${n === 1 ? "flow" : "flows"}`;
const arNodes = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "عقدة واحدة";
  if (category === "two") return "عقدتان";
  if (category === "few") return `${arCount.format(n)} عقد`;
  return `${arCount.format(n)} عقدة`;
};
const arFlows = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "تدفق واحد";
  if (category === "two") return "تدفقان";
  if (category === "few") return `${arCount.format(n)} تدفقات`;
  return `${arCount.format(n)} تدفقًا`;
};
const arSessionsOf = (formatted: string, n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "جلسة واحدة";
  if (category === "two") return "جلستان";
  if (category === "few") return `${formatted} جلسات`;
  return `${formatted} جلسة`;
};
// The stages of a funnel chart.
const enStages = (n: number) => `${enCount.format(n)} ${n === 1 ? "stage" : "stages"}`;
const arStages = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "مرحلة واحدة";
  if (category === "two") return "مرحلتان";
  if (category === "few") return `${arCount.format(n)} مراحل`;
  return `${arCount.format(n)} مرحلة`;
};
// The words of a Heatmap chart: a day of the month as an ordinal, the days it spans and their total.
const enOrdinalRules = new Intl.PluralRules("en", { type: "ordinal" });
const enOrdinalSuffix: Record<string, string> = { one: "st", two: "nd", few: "rd", other: "th" };
const enOrdinal = (n: number) => `${n}${enOrdinalSuffix[enOrdinalRules.select(n)]}`;
const enDays = (n: number) => `${enCount.format(n)} ${n === 1 ? "day" : "days"}`;
const arDays = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "يوم واحد";
  if (category === "two") return "يومين";
  if (category === "few") return `${arCount.format(n)} أيام`;
  return `${arCount.format(n)} يومًا`;
};
const arContributionsOf = (formatted: string, n: number) => {
  const category = arCount.category(n);
  if (category === "zero") return "لا مساهمات";
  if (category === "one") return "مساهمة واحدة";
  if (category === "two") return "مساهمتان";
  if (category === "few") return `${formatted} مساهمات`;
  return `${formatted} مساهمة`;
};
const enList = new Intl.ListFormat("en", { style: "long", type: "conjunction" });
// Arabic joins with a comma and a conjunction that attaches to the last word. Intl.ListFormat adds
// invisible direction marks around each item, which a plain string comparison would trip over.
const arSunburstSegments = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "قطعة واحدة";
  if (category === "two") return "قطعتان";
  if (category === "few") return `${arCount.format(n)} قطع`;
  return `${arCount.format(n)} قطعة`;
};
const arSunburstRings = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "حلقة واحدة";
  if (category === "two") return "حلقتين";
  if (category === "few") return `${arCount.format(n)} حلقات`;
  return `${arCount.format(n)} حلقة`;
};
const arSunburstParts = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "جزء واحد";
  if (category === "two") return "جزآن";
  if (category === "few") return `${arCount.format(n)} أجزاء`;
  return `${arCount.format(n)} جزءًا`;
};
const arList = (items: string[]) =>
  items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join("، ")} و${items[items.length - 1]}`;

// "1 row", "3 rows", with the Arabic forms of the noun.
const enRows = (n: number) => `${enCount.format(n)} ${n === 1 ? "row" : "rows"}`;
const arRows = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "صف واحد";
  if (category === "two") return "صفان";
  if (category === "few") return `${arCount.format(n)} صفوف`;
  return `${arCount.format(n)} صفًا`;
};
const enCells = (n: number) => `${enCount.format(n)} ${n === 1 ? "cell" : "cells"}`;
const arCells = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "خلية واحدة";
  if (category === "two") return "خليتان";
  if (category === "few") return `${arCount.format(n)} خلايا`;
  return `${arCount.format(n)} خلية`;
};
const enColumns = (n: number) => `${enCount.format(n)} ${n === 1 ? "column" : "columns"}`;
const arColumns = (n: number) => {
  const category = arCount.category(n);
  if (category === "one") return "عمود واحد";
  if (category === "two") return "عمودان";
  if (category === "few") return `${arCount.format(n)} أعمدة`;
  return `${arCount.format(n)} عمودًا`;
};

const enTable: TableMessages = {
  yes: "Yes",
  no: "No",
  search: "Search",
  filter: "Filter",
  filterColumn: (name) => `Filter ${name}`,
  contains: "Contains",
  min: "Minimum",
  max: "Maximum",
  from: "From",
  to: "To",
  clearFilter: "Clear filter",
  reset: "Reset",
  columns: "Columns",
  resetColumns: "Reset columns",
  density: "Density",
  densities: { compact: "Compact", default: "Default", comfortable: "Comfortable" },
  export: "Export CSV",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  removeSort: "Remove sort",
  hideColumn: "Hide column",
  pinStart: "Pin to start",
  pinEnd: "Pin to end",
  unpin: "Unpin",
  moveStart: "Move toward start",
  moveEnd: "Move toward end",
  columnOptions: (name) => `${name} column options`,
  sorted: (name, direction) =>
    direction === "none" ? `${name}, not sorted` : `Sorted by ${name}, ${direction}`,
  results: (n) => (n === 0 ? "No results" : enRows(n)),
  selected: (n) => `${enRows(n)} selected`,
  selectAll: "Select all rows",
  selectPage: "Select all rows on this page",
  selectAllMatching: (n) => `Select all ${enRows(n)}`,
  clearSelection: "Clear selection",
  selectRow: (name) => `Select ${name}`,
  rowActions: (name) => `Actions for ${name}`,
  showDetails: (name) => `Details for ${name}`,
  expandRow: (name) => `Expand ${name}`,
  collapseRow: (name) => `Collapse ${name}`,
  rowName: (n) => `row ${enCount.format(n)}`,
  selectionColumn: "Selection",
  detailsColumn: "Details",
  actionsColumn: "Actions",
  retry: "Try again",
  loading: "Loading rows",
  loadMore: "Load more",
  loaded: (loaded, total) => `${enCount.format(loaded)} of ${enRows(total)}`,
  resizeColumn: (name) => `Resize ${name} column`,
  editCell: (column, row) => `${column} for ${row}`,
  gridInstructions:
    "Arrow keys move between cells. Enter edits, Shift with Space selects the row. On a column header, Enter sorts, Alt with the down arrow opens its menu, and Shift with the side arrows resizes it.",
  edit: "Edit",
  save: "Save",
  cancel: "Cancel",
  delete: "Delete",
  addRow: "Add row",
  editRow: (name) => `Edit ${name}`,
  saveRow: (name) => `Save ${name}`,
  cancelRow: (name) => `Cancel editing ${name}`,
  deleteRow: (name) => `Delete ${name}`,
  rowDeleted: (name) => `${name} deleted`,
  rowSaved: (name) => `${name} saved`,
  rowAdded: "Row added",
  newRow: "new row",
  saveFailed: "The row could not be saved",
  undo: "Undo",
  redo: "Redo",
  undone: "Undone",
  redone: "Redone",
  invalidValue: "This value is not allowed here",
  required: "A value is needed",
  cellValue: (cell) => `Value of ${cell}`,
  rowNumbers: "Row numbers",
  copied: (n) => `${enCells(n)} copied`,
  pasted: (n) => `${enCells(n)} pasted`,
  cleared: (n) => `${enCells(n)} cleared`,
  filled: (n) => `${enCells(n)} filled`,
  fillHandle: "Fill handle",
  skipped: (n) => `${enCells(n)} skipped`,
  columnWidth: (name, width) => `${name}: ${width} pixels wide`,
  columnMoved: (name, position, total) => `${name}: column ${position} of ${total}`,
  branchFailed: (name) => `${name} could not be loaded`,
  loadFailed: "Could not load",
  pagesOf: (name) => `Pages of ${name}`,
  rangeSelected: (rows, columns) => `${enRows(rows)} by ${enColumns(columns)} selected`,
  count: "Count",
  sum: "Sum",
  average: "Average",
  lowest: "Min",
  highest: "Max",
};

const arTable: TableMessages = {
  yes: "نعم",
  no: "لا",
  search: "بحث",
  filter: "تصفية",
  filterColumn: (name) => `تصفية ${name}`,
  contains: "يحتوي على",
  min: "الحد الأدنى",
  max: "الحد الأعلى",
  from: "من",
  to: "إلى",
  clearFilter: "إزالة التصفية",
  reset: "إعادة ضبط",
  columns: "الأعمدة",
  resetColumns: "إعادة ضبط الأعمدة",
  density: "الكثافة",
  densities: { compact: "متراص", default: "عادي", comfortable: "مريح" },
  export: "تصدير CSV",
  sortAscending: "ترتيب تصاعدي",
  sortDescending: "ترتيب تنازلي",
  removeSort: "إزالة الترتيب",
  hideColumn: "إخفاء العمود",
  pinStart: "تثبيت في البداية",
  pinEnd: "تثبيت في النهاية",
  unpin: "إلغاء التثبيت",
  moveStart: "نقل نحو البداية",
  moveEnd: "نقل نحو النهاية",
  columnOptions: (name) => `خيارات عمود ${name}`,
  sorted: (name, direction) =>
    direction === "none"
      ? `${name}، بلا ترتيب`
      : `مرتب حسب ${name}، ${direction === "ascending" ? "تصاعديًا" : "تنازليًا"}`,
  results: (n) => (n === 0 ? "لا توجد نتائج" : arRows(n)),
  selected: (n) => `المحدد: ${arRows(n)}`,
  selectAll: "تحديد كل الصفوف",
  selectPage: "تحديد كل صفوف هذه الصفحة",
  selectAllMatching: (n) => `تحديد الكل (${arRows(n)})`,
  clearSelection: "إلغاء التحديد",
  selectRow: (name) => `تحديد ${name}`,
  rowActions: (name) => `إجراءات ${name}`,
  showDetails: (name) => `تفاصيل ${name}`,
  expandRow: (name) => `توسيع ${name}`,
  collapseRow: (name) => `طي ${name}`,
  rowName: (n) => `الصف ${arCount.format(n)}`,
  selectionColumn: "التحديد",
  detailsColumn: "التفاصيل",
  actionsColumn: "الإجراءات",
  retry: "إعادة المحاولة",
  loading: "جارٍ تحميل الصفوف",
  loadMore: "تحميل المزيد",
  loaded: (loaded, total) => `${arCount.format(loaded)} من ${arRows(total)}`,
  resizeColumn: (name) => `تغيير عرض عمود ${name}`,
  editCell: (column, row) => `${column} في ${row}`,
  gridInstructions:
    "الأسهم تنقلك بين الخلايا. مفتاح الإدخال يحرّر، وShift مع المسافة يحدد الصف. على رأس العمود: الإدخال يرتّب، وAlt مع السهم السفلي يفتح قائمته، وShift مع السهمين الجانبيين يغيّر عرضه.",
  edit: "تعديل",
  save: "حفظ",
  cancel: "إلغاء",
  delete: "حذف",
  addRow: "إضافة صف",
  editRow: (name) => `تعديل ${name}`,
  saveRow: (name) => `حفظ ${name}`,
  cancelRow: (name) => `إلغاء تعديل ${name}`,
  deleteRow: (name) => `حذف ${name}`,
  rowDeleted: (name) => `حُذف ${name}`,
  rowSaved: (name) => `حُفظ ${name}`,
  rowAdded: "أُضيف صف",
  newRow: "الصف الجديد",
  saveFailed: "تعذر حفظ الصف",
  undo: "تراجع",
  redo: "إعادة",
  undone: "تم التراجع",
  redone: "تمت الإعادة",
  invalidValue: "هذه القيمة غير مقبولة هنا",
  required: "القيمة مطلوبة",
  cellValue: (cell) => `قيمة ${cell}`,
  rowNumbers: "أرقام الصفوف",
  copied: (n) => `نُسخ: ${arCells(n)}`,
  pasted: (n) => `لُصق: ${arCells(n)}`,
  cleared: (n) => `مُسح: ${arCells(n)}`,
  filled: (n) => `مُلئ: ${arCells(n)}`,
  fillHandle: "مقبض التعبئة",
  skipped: (n) => `تم تجاوز ${arCells(n)}`,
  columnWidth: (name, width) => `${name}: العرض ${width} بكسل`,
  columnMoved: (name, position, total) => `${name}: العمود ${position} من ${total}`,
  branchFailed: (name) => `تعذر تحميل ${name}`,
  loadFailed: "تعذر التحميل",
  pagesOf: (name) => `صفحات ${name}`,
  rangeSelected: (rows, columns) => `المحدد: ${arRows(rows)} في ${arColumns(columns)}`,
  count: "العدد",
  sum: "المجموع",
  average: "المتوسط",
  lowest: "الأصغر",
  highest: "الأكبر",
};

export const en: Messages = {
  loading: "Loading",
  done: "Done",
  tryAgain: "Try again",
  confirmByPerson: "A person must confirm this action",
  holdButtonHint: "Press and hold to confirm",
  holdButtonShort: "Keep holding",
  holdButtonAgain: "Press again",
  doubtSure: "Are you sure?",
  doubtLast: "No undo. Still sure?",
  revealHoldHint: "Press and hold to show",
  revealShow: "Show {label}",
  slideConfirm: "Slide to confirm",
  slideHint: "Slide to the end, or press the arrow keys",
  splitMenuFor: "{action}: more options",
  splitMenu: "More options",
  confirmButtonPrompt: "Are you sure?",
  confirmButtonConfirm: "Confirm",
  confirmButtonCancel: "Cancel",
  confirmButtonPending: "Working…",
  confirmButtonDone: "Done",
  confirmButtonError: "Couldn’t finish",
  confirmButtonRetry: "Retry",
  confirmButtonUndo: "Undo",
  confirmButtonUndoing: "Restoring…",
  confirmButtonAsk: "{prompt} Choose {confirm}, or press Escape to cancel.",
  confirmButtonAskHold: "{prompt} Press and hold {confirm}, or press Escape to cancel.",
  confirmButtonHold: "Press and hold",
  confirmButtonHoldShort: "Hold longer to confirm",
  confirmButtonUndoAvailable: "Undo is available",
  confirmButtonCountdown: "Starting in",
  confirmButtonCounting: "{label} {n}. Press Cancel or Escape to stop.",
  confirmButtonCancelled: "Cancelled",
  confirmButtonUndone: "Undone",
  iconButtonNeedsLabel: "An icon-only Button needs an aria-label.",
  groupNeedsLabel: "A ButtonGroup needs an aria-label or aria-labelledby.",
  floatGroupNeedsLabel: "A FloatGroup needs an aria-label or aria-labelledby.",
  toggleNeedsLabel: "An icon-only Toggle needs an aria-label.",
  toggleGroupNeedsLabel: "A ToggleGroup needs an aria-label or aria-labelledby.",
  toolbarNeedsLabel: "A Toolbar needs an aria-label or aria-labelledby.",
  segmentedNeedsName:
    "Segmented needs an aria-label, an aria-labelledby, or a Field label to be named.",
  segmentedItemNeedsLabel: "An icon-only SegmentedItem needs an aria-label.",
  badgeNeedsLabel: "An icon-only Badge needs an aria-label.",
  badgeStatusNeedsText: "A status Badge needs visible text: color and an icon alone do not say it.",
  badgeRemove: "Remove",
  badgeRemoveInLink:
    "A Badge made a link with render cannot also have onRemove: a button cannot sit inside a link.",
  avatarBadgeNeedsLabel: "An AvatarBadge needs a label: color alone does not say the status.",
  avatarGroupNeedsLabel: "An AvatarGroup needs an aria-label or aria-labelledby.",
  avatarShowMore: "Show {n} more",
  avatarShowFewer: "Show fewer",
  clear: "Clear",
  search: "Search",
  openLink: "Open link",
  invalidUrl: "Enter a valid link",
  countryCode: "Country code",
  searchCountries: "Search for a country or a code",
  noCountries: "No country found",
  commonCountries: "Common",
  otherCountries: "Other countries",
  callNumber: "Call this number",
  whatsappChat: "Open a WhatsApp chat",
  invalidPhone: "Enter a valid phone number",
  increase: "Increase",
  decrease: "Decrease",
  invalidNumber: "Enter a valid number",
  numberRange: (min, max) =>
    min !== undefined && max !== undefined
      ? `Enter a number from ${min} to ${max}`
      : min !== undefined
        ? `Enter a number of ${min} or more`
        : `Enter a number of ${max} or less`,
  scrubSet: (text) => `Set to ${text}`,
  scrubCanceled: (text) => `Back to ${text}`,
  showPassword: "Show password",
  capsLockOn: "Caps Lock is on",
  generatePassword: "Generate a password",
  copyPassword: "Copy the password",
  copiedPassword: "Copied",
  codeCopy: "Copy code",
  codeCopied: "Code copied",
  codeCopyFailed: "Could not copy the code",
  codeCopyAdded: "Copy added lines",
  codeCopiedAdded: "Added lines copied",
  codeSource: "Source code",
  codeLabel: (name) => `${name} source code`,
  codeShowAll: (lines) => `Show all ${enCount.format(lines)} lines`,
  codeShowLess: "Show fewer lines",
  codeFold: "Hide code",
  codeUnfold: "Show code",
  codeDownload: "Download code",
  codeWrap: "Wrap lines",
  codeWriting: "Writing",
  codeReady: "Ready",
  codePackageManager: "Package manager",
  codePrompt: "Prompt",
  codeAdded: "Added: ",
  codeRemoved: "Removed: ",
  passwordStrength: "Password strength",
  strengthLevels: ["Weak", "Fair", "Good", "Strong"],
  passwordMatches: "The passwords match",
  passwordMismatch: "The passwords do not match",
  passwordWeak: "Choose a stronger password",
  passwordRules: "The password does not meet the requirements",
  passwordRequirements: "Password requirements",
  ruleLength: (n) => `At least ${n} characters`,
  ruleLower: "A lowercase letter",
  ruleUpper: "An uppercase letter",
  ruleNumber: "A number",
  ruleSymbol: "A symbol",
  ruleMet: "met",
  ruleUnmet: "not met",
  verificationCode: "Verification code",
  resendCode: "Resend code",
  resendIn: (time) => `Resend code in ${time}`,
  dateLabel: "Date",
  timeLabel: "Time",
  startDate: "Start date",
  endDate: "End date",
  chooseDate: "Choose date",
  clearDate: "Clear date",
  calendarLabel: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  monthLabel: "Month",
  yearLabel: "Year",
  dayUnit: "DD",
  monthUnit: "MM",
  yearUnit: "YYYY",
  invalidDate: "Enter a valid date.",
  dateUnavailable: "This date isn't available.",
  dateNotAllowed: "Enter a date that can be chosen.",
  slotDays: "Choose a day",
  slotTimes: (date) => `Choose a time on ${date}`,
  earlierDays: "Earlier days",
  laterDays: "Later days",
  slotChooseDay: "Choose a day to see its times.",
  slotNoDays: "There are no days to choose from.",
  slotsAvailable: (n) => `${enCount.format(n)} available`,
  slotFull: "Full",
  carouselRole: "carousel",
  carouselSlideRole: "slide",
  carouselSlide: (n, total) => `${enCount.format(n)} of ${enCount.format(total)}`,
  carouselPrevious: "Previous slide",
  carouselNext: "Next slide",
  carouselPlay: "Start the slideshow",
  carouselPause: "Pause the slideshow",
  carouselIndicators: "Choose a slide",
  carouselGoTo: (n) => `Go to slide ${enCount.format(n)}`,
  paginationLabel: "Pagination",
  paginationPrevious: "Previous page",
  paginationNext: "Next page",
  paginationFirst: "First page",
  paginationLast: "Last page",
  paginationPreviousText: "Previous",
  paginationNextText: "Next",
  paginationFirstText: "First",
  paginationLastText: "Last",
  paginationPage: (n) => `Page ${n}`,
  paginationStatus: (page, count) => `Page ${page} of ${count}`,
  paginationSummary: (from, to, total) => `Showing ${from}–${to} of ${total}`,
  paginationNoItems: "No items",
  paginationPageSize: "Items per page",
  paginationGoto: "Go to page",
  paginationGotoSubmit: "Go",
  paginationJump: (n) => `Jump to page ${n}`,
  breadcrumbLabel: "Breadcrumb",
  breadcrumbShowHidden: "Show hidden path",
  breadcrumbMore: "More",
  sliderMinimum: "Minimum",
  sliderMaximum: "Maximum",
  sliderRangeStart: "Start of the range",
  sliderRangeEnd: "End of the range",
  sliderThumb: (n, total) => `${enCount.format(n)} of ${enCount.format(total)}`,
  sliderLookFallback:
    "The inline look is horizontal, the strip look is a horizontal pair of thumbs and the ruler look is one thumb on a horizontal track; a Slider with children keeps its default look.",
  meterNeedsName: "A Meter needs a label or an aria-label to be read by a screen reader.",
  countdownLabel: "Time remaining",
  countdownComplete: "Time's up",
  countdownOvertime: "Overdue",
  countdownNeedsTarget: "A Countdown needs a `to` or a `duration`, or a controller that has one.",
  countdownUnit: (unit, style) =>
    style === "short"
      ? { days: "d", hours: "h", minutes: "m", seconds: "s" }[unit]
      : { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" }[unit],
  countdownCount: (unit, n) => {
    const noun = { days: "day", hours: "hour", minutes: "minute", seconds: "second" }[unit];
    return `${enCount.format(n)} ${noun}${n === 1 ? "" : "s"}`;
  },
  countdownJoin: (items) =>
    items.length < 2
      ? (items[0] ?? "")
      : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`,
  countdownRemaining: (text) => `${text} remaining`,
  countdownOverdue: (text) => `Overdue by ${text}`,
  ratingStars: (value, max) =>
    `${enCount.format(value)} of ${enCount.format(max)} ${max === 1 ? "star" : "stars"}`,
  ratingReadOnly: (value, max) => `Rated ${enCount.format(value)} out of ${enCount.format(max)}`,
  ratingOutOf: (value, max) => `${enCount.format(value)} of ${enCount.format(max)}`,
  ratingCount: (n) => `${enCount.format(n)} ${n === 1 ? "rating" : "ratings"}`,
  ratingNeedsName:
    "A Rating needs an aria-label, an aria-labelledby, or a Field label to be named.",
  signatureLabel: "Signature",
  signatureNone: "No signature",
  signatureSigned: "Signed",
  signatureHint: "Sign here",
  signatureUndo: "Undo",
  signatureRedo: "Redo",
  signatureClear: "Clear",
  signatureInkGroup: "Ink color",
  signatureInkInk: "Black ink",
  signatureInkBlue: "Blue ink",
  signatureInkViolet: "Violet ink",
  signatureInkRed: "Red ink",
  signatureWidthGroup: "Pen width",
  signatureWidthFine: "Fine",
  signatureWidthMedium: "Medium",
  signatureWidthBold: "Bold",
  signatureSavePng: "Save PNG",
  signatureSaveSvg: "Save SVG",
  signatureKeys:
    "Draw with a mouse, a finger or a pen. Press Control or Command Z to undo, add Shift to redo, and Delete to clear.",
  signatureAdded: "Signature added",
  signatureCleared: "Signature cleared",
  signatureUndone: "Undone",
  signatureRedone: "Redone",
  signatureRequired: "Please sign before you continue.",
  signatureTypeInstead: "Can't draw? Type your name instead",
  signatureDrawInstead: "Draw instead",
  signatureTypeLabel: "Type your name",
  signatureTypePlaceholder: "Full name",
  waterfallNeedsName: "A Waterfall needs an aria-label or an aria-labelledby to be named.",
  waterfallName: "Name",
  waterfallTimeline: "Timeline",
  waterfallEmpty: "There are no spans to show.",
  waterfallBarLabel: (start, duration) => `Starts at ${start}, lasts ${duration}`,
  timelineNeedsName: "A Timeline needs an aria-label or an aria-labelledby to be a named list.",
  timelineStatus: (status) =>
    ({ complete: "completed", current: "in progress", upcoming: "upcoming" })[status],
  treeNeedsName: "A Tree needs an aria-label or an aria-labelledby to be named.",
  treeLoading: (label) => `Loading ${label}`,
  treeLoadFailed: (label) => `${label} did not load. Try again.`,
  treeExpanded: "Expanded",
  treeCollapsed: "Collapsed",
  scrollAreaToEnd: "Scroll to the end",
  popoverClose: "Close",
  menubar: "Menu bar",
  navigationMenu: "Main navigation",
  menuPending: "Still working",
  commandSearch: "Search commands",
  commandPlaceholder: "Type a command or search",
  commandPalette: "Command palette",
  commandPending: "Still working",
  commandError: "The results could not be loaded",
  commandPages: "Open pages",
  triggerMenuPending: "Still working",
  triggerMenuError: "The suggestions could not be loaded",
  triggerMenuKeys: "Use the up and down arrows to move, and Enter to choose",
  mentionLimit: "You can mention up to {n}",
  mentionDuplicate: "{name} is already mentioned",
  mentionKind: "mention",
  mentionAdded: "Mentioned",
  mentionFull: "Limit reached",
  popoverHoverPreview:
    'A Popover with trigger="hover" is a preview of a link: it has no Close part, close button or shortcut. Use a press Popover for those.',
  dialogClose: "Close",
  toastRegion: "Notifications",
  toastClose: "Close",
  toastPending: "Still working",
  undoToastRegion: "Undo",
  undoToastUndo: "Undo",
  undoToastUndoing: "Restoring…",
  undoToastItems: enItems,
  undoToastDone: (kind, items) => `${items} ${enUndoVerbs[kind] ?? "updated"}`,
  undoToastJoin: enUndoJoin,
  undoToastRestored: (items) => `${items} restored`,
  undoToastUndoFailed: "Couldn’t undo. Try again.",
  undoToastCommitFailed: "Couldn’t finish. The items are back in the list.",
  undoToastWithin: (seconds) => `You have ${enSeconds(seconds)} to undo.`,
  undoToastShortcut: (keys) => `Press ${keys} to undo.`,
  alertClose: "Dismiss alert",
  alertInfo: "Information",
  alertSuccess: "Success",
  alertWarning: "Warning",
  alertDestructive: "Error",
  emptyStateNoResultsTitle: "No results found",
  emptyStateNoResultsDescription: "Try a shorter search, or clear the filters.",
  emptyStateNoDataTitle: "Nothing here yet",
  emptyStateNoDataDescription: "When there is something to show, it will appear here.",
  emptyStateErrorTitle: "Something went wrong",
  emptyStateErrorDescription: "This could not be loaded. Try again in a moment.",
  emptyStateOfflineTitle: "You are offline",
  emptyStateOfflineDescription:
    "Check your connection. This will load again when you are back online.",
  emptyStateNoAccessTitle: "You do not have access",
  emptyStateNoAccessDescription: "Ask the owner to give you permission to see this.",
  emptyStateFirstUseTitle: "Get started",
  emptyStateFirstUseDescription: "Create your first item to see it here.",
  inlineEditName: "{label}: {value}. Edit",
  inlineEditNameUnlabeled: "{value}. Edit",
  inlineEditEmpty: "Empty",
  inlineEditSave: "Save",
  inlineEditCancel: "Cancel",
  inlineEditSaving: "Saving",
  inlineEditSaved: "Saved",
  inlineEditCanceled: "Edit canceled",
  inlineEditSaveFailed: "Could not save. Try again.",
  inlineEditRolledBack: "Could not save, so the previous text is back.",
  inlineEditRetry: "Retry",
  inlineEditNeedsLabel: "An InlineEdit needs a label, so its button and its field have a name.",
  announcementRegion: "Announcements",
  announcementClose: "Dismiss announcement",
  announcementPrevious: "Previous announcement",
  announcementNext: "Next announcement",
  announcementPause: "Pause the announcements",
  announcementPlay: "Rotate the announcements",
  announcementInfo: "Information",
  announcementSuccess: "Good news",
  announcementWarning: "Warning",
  announcementDestructive: "Important",
  marqueeRegion: "Scrolling content",
  marqueePause: "Pause scrolling",
  marqueePlay: "Resume scrolling",
  kbdKeys: {
    command: "Command",
    windows: "Windows",
    control: "Control",
    option: "Option",
    alt: "Alt",
    shift: "Shift",
    enter: "Enter",
    escape: "Escape",
    tab: "Tab",
    space: "Space",
    backspace: "Backspace",
    delete: "Delete",
    arrowUp: "Up arrow",
    arrowDown: "Down arrow",
    arrowLeft: "Left arrow",
    arrowRight: "Right arrow",
    pageUp: "Page up",
    pageDown: "Page down",
    home: "Home",
    end: "End",
    capsLock: "Caps lock",
    plus: "Plus",
  },
  kbdThen: "then",
  resizableHandle: "Resize panels",
  drawerClose: "Close",
  drawerHandle: "Resize the drawer",
  drawerPending: "Still working",
  imageCropper: "Image cropper",
  imageCropperSelection: "Crop area",
  imageCropperSelectionValue: ({ width, height, x, y }) =>
    `${width} by ${height} pixels, at ${x}, ${y}`,
  imageCropperHandleValue: ({ width, height }) => `${width} by ${height} pixels`,
  imageCropperSelectionRole: "crop area",
  imageCropperHandleRole: "resize handle",
  imageCropperHandle: {
    n: "Top edge",
    e: "Right edge",
    s: "Bottom edge",
    w: "Left edge",
    ne: "Top right corner",
    nw: "Top left corner",
    se: "Bottom right corner",
    sw: "Bottom left corner",
  },
  imageCropperZoom: "Zoom",
  imageCropperZoomIn: "Zoom in",
  imageCropperZoomOut: "Zoom out",
  imageCropperRotate: "Rotate clockwise",
  imageCropperRotateBack: "Rotate counterclockwise",
  imageCropperFlipHorizontal: "Flip horizontally",
  imageCropperFlipVertical: "Flip vertically",
  imageCropperReset: "Reset",
  imageCropperSave: "Crop",
  imageCropperRatios: "Aspect ratio",
  imageCropperRatioFree: "Free",
  imageCropperError: "The image could not be loaded.",
  imageCropperChoose: "Choose an image",
  imageCropperEmpty: "Choose an image to start cropping.",
  colorPicker: "Color",
  colorChannel: {
    hue: "Hue",
    saturation: "Saturation",
    brightness: "Brightness",
    lightness: "Lightness",
    chroma: "Chroma",
    red: "Red",
    green: "Green",
    blue: "Blue",
    alpha: "Opacity",
  },
  colorArea: "Color area",
  colorAreaRole: "2D slider",
  colorAreaValue: (x, y) => `${x}, ${y}`,
  colorInput: "Color value",
  colorEyeDropper: "Pick a color from the screen",
  colorDone: "Done",
  colorPresets: "Preset colors",
  colorSaved: "Saved colors",
  colorSave: "Save this color",
  colorUnsave: "Remove this color from the saved ones",
  colorFormat: (format) => `Written as ${format}. Change the format`,
  colorContrast: (ratio, grade) => `Contrast ${ratio} to 1, ${grade}`,
  colorContrastAgainst: "against background",
  colorGrade: { aaa: "AAA", aa: "AA", aaLarge: "AA large", fail: "Fails" },
  heatmapNoData: "No data",
  heatmapLess: "Less",
  richText: {
    label: "Rich text editor",
    placeholder: "Write something…",
    toolbar: "Formatting",
    loading: "Loading the editor",
    tools: {
      undo: "Undo",
      redo: "Redo",
      block: "Text style",
      bold: "Bold",
      italic: "Italic",
      underline: "Underline",
      strike: "Strikethrough",
      code: "Inline code",
      subscript: "Subscript",
      superscript: "Superscript",
      link: "Link",
      bulletList: "Bulleted list",
      orderedList: "Numbered list",
      taskList: "Task list",
      outdent: "Decrease indent",
      indent: "Increase indent",
      blockquote: "Quote",
      codeBlock: "Code block",
      horizontalRule: "Divider",
      align: "Alignment",
      direction: "Text direction",
      image: "Image",
      table: "Table",
      clear: "Clear formatting",
    },
    blocks: {
      paragraph: "Paragraph",
      heading1: "Heading 1",
      heading2: "Heading 2",
      heading3: "Heading 3",
      heading4: "Heading 4",
    },
    alignments: {
      start: "Align to start",
      center: "Center",
      end: "Align to end",
      justify: "Justify",
    },
    directions: { ltr: "Left to right", rtl: "Right to left", auto: "Automatic" },
    table: {
      insert: "Insert table",
      rowAfter: "Add row below",
      columnAfter: "Add column after",
      deleteRow: "Delete row",
      deleteColumn: "Delete column",
      headerRow: "Toggle header row",
      delete: "Delete table",
    },
    link: {
      title: "Link",
      address: "Address",
      text: "Text",
      placeholder: "https://example.com",
      apply: "Apply",
      remove: "Remove link",
      added: "Link added",
      removed: "Link removed",
      problems: {
        empty: "Enter an address",
        invalid: "That is not a valid address",
        protocol: "That kind of link is not allowed",
      },
    },
    image: {
      title: "Image",
      address: "Image address",
      alt: "Description",
      insert: "Insert",
      upload: "Upload a file",
      uploading: "Uploading…",
      failed: "The upload failed. Try again.",
      invalid: "Enter an address that starts with https://",
      added: "Image added",
    },
    on: (name) => `${name} on`,
    off: (name) => `${name} off`,
    words: (count) => `${enCount.format(count)} ${count === 1 ? "word" : "words"}`,
    characters: (count) => `${enCount.format(count)} ${count === 1 ? "character" : "characters"}`,
    limit: (count, max) => `${enCount.format(count)} / ${enCount.format(max)}`,
    limitReached: "Character limit reached",
    blockHint: "Type / for blocks",
    slash: { label: "Blocks", empty: "No block matches" },
    selectionToolbar: "Format the selection",
  },
  heatmapMore: "More",
  heatmapQuarter: (n) => `Q${enCount.format(n)}`,
  heatmapLoading: "Loading",
  chartLoading: "Loading the chart",
  chartNoData: "No data to show",
  chartNoValue: "No value",
  chartMoreNotes: (count) => `+${count} more`,
  chartRoleDescription: "chart",
  chartDataTableCaption: "The data of this chart",
  chartTotal: "Total",
  chartSummary: (name, series, points, from, to) =>
    `${name}: ${enCount.format(series)} series, ${enCount.format(points)} ${points === 1 ? "point" : "points"}, from ${from} to ${to}.`,
  chartKeyboardHint:
    "Use the arrow keys to move between points, Home and End to jump to the ends, and Escape to leave.",
  chartPointAnnouncement: (label, position, total, values) =>
    `${label}, ${enCount.format(position)} of ${enCount.format(total)}: ${values}`,
  chartLegendLabel: "Series",
  pieChartName: "Pie chart",
  donutChartName: "Donut chart",
  pieChartSummary: (name, slices, total) =>
    `${name}: ${enCount.format(slices)} ${slices === 1 ? "slice" : "slices"}, ${total} in total.`,
  pieChartHint:
    "Use the arrow keys to move between slices, Home and End to jump to the ends, and Escape to leave.",
  pieChartSlice: "Slice",
  pieChartValue: "Value",
  pieChartShare: "Share",
  pieChartTotal: "Total",
  pieChartNeedsName: "A pie chart needs a name: give it aria-label or aria-labelledby.",
  chartSelectionAnnouncement: (from, to) => `Selected from ${from} to ${to}`,
  chartSelectionCleared: "Selection cleared",
  chartBrushLabel: "Visible range",
  chartBrushStart: "Start of the range",
  chartBrushEnd: "End of the range",
  chartBrushRange: (from, to) => `From ${from} to ${to}`,
  lineChartName: "Line chart",
  lineChartHidden: (name) => `${name} is hidden`,
  chartProfit: "Profit",
  chartLoss: "Loss",
  chartProfitLoss: "Profit and loss",
  barChartName: "Bar chart",
  barChartHint:
    "Use the arrow keys to move between the bars, Home and End to jump to the ends, and Escape to leave.",
  barChartCategory: "Category",
  barChartTotal: "Total",
  barChartRange: (low, high) => `from ${low} to ${high}`,
  barChartNeedsName: "A bar chart needs a name: give it aria-label or aria-labelledby.",
  radialChartName: "Radial chart",
  radialChartHint:
    "Use the arrow keys to move around the chart, Home and End to jump to the first and last, and Escape to leave.",
  radialChartCategory: "Category",
  radialChartTotal: "Total",
  radialChartNeedsName: "A radial chart needs a name: give it aria-label or aria-labelledby.",
  ringChartName: "Ring chart",
  ringChartHint:
    "Use the arrow keys to move between the rings, Home and End to jump to the first and last, and Escape to leave.",
  ringChartSummary: (rings) =>
    `Ring chart: ${enCount.format(rings)} ${rings === 1 ? "ring" : "rings"}.`,
  ringChartLabel: "Ring",
  ringChartValue: "Value",
  ringChartMaximum: "Maximum",
  ringChartProgress: "Progress",
  ringChartTotal: "Total",
  ringChartNeedsName: "A ring chart needs a name: give it aria-label or aria-labelledby.",
  gaugeChartName: "Gauge",
  gaugeChartTotal: "Total",
  gaugeChartFigure: (label, figure) => `${label} ${figure}`,
  gaugeChartReading: (figure, percent) => `${figure}, ${percent} of the scale`,
  gaugeChartInZone: (reading, zone, zones) => `${reading}, in zone ${zone} of ${zones}`,
  gaugeChartZones: (ranges) => `Zones: ${ranges}.`,
  gaugeChartZoneRange: (from, to) => `${from} to ${to}`,
  gaugeChartNeedsName:
    "A gauge needs a name: give it aria-label, aria-labelledby or a centerValue.",
  areaChartName: (kind) =>
    kind === "stacked"
      ? "Stacked area chart"
      : kind === "percent"
        ? "Percent area chart"
        : "Area chart",
  radarChartSummary: (series, metrics) =>
    `Radar chart: ${enCount.format(series)} series on ${enCount.format(metrics)} ${metrics === 1 ? "metric" : "metrics"}.`,
  radarChartHint:
    "Use the arrow keys to move between the series, Home and End to jump to the ends, and Escape to leave.",
  radarChartNeedsName: "A radar chart needs a name: give it aria-label or aria-labelledby.",
  sankeyChartName: "Sankey chart",
  sankeyChartSummary: (nodes, links) => `Sankey chart: ${enNodes(nodes)} and ${enFlows(links)}.`,
  sankeyChartHint:
    "Use Up and Down to move between the nodes of a column, the arrow along the flow to follow its biggest flow, the arrow against it to go back, Home and End to jump to the ends, and Escape to leave.",
  sankeyChartNeedsName: "A Sankey chart needs a name: give it aria-label or aria-labelledby.",
  sunburstChartName: (root) => `Sunburst chart of ${root}`,
  sunburstChartSummary: (segments, rings, total) =>
    `Sunburst chart: ${enCount.format(segments)} ${segments === 1 ? "segment" : "segments"} in ${enCount.format(rings)} ${rings === 1 ? "ring" : "rings"}, total ${total}.`,
  sunburstChartHint:
    "Use the side arrow keys to move round a ring, Down and Up to step out to the parts and back, Home and End for the ends of a ring, Enter to zoom in and Escape to zoom out.",
  sunburstHintRoot: "Click a segment to zoom in · hover to inspect",
  sunburstHintZoomed: "Click the center to zoom out",
  sunburstDrillPath: (chart) => `Drill-down path of ${chart}`,
  sunburstShowing: (name) => `Showing ${name}.`,
  sunburstShare: (percent) => `${percent} of the total`,
  sunburstLevel: (level) => `level ${enCount.format(level)}`,
  sunburstParts: (parts) =>
    `${enCount.format(parts)} ${parts === 1 ? "part" : "parts"}, press Enter to zoom in`,
  sunburstTableSegment: "Segment",
  sunburstTableLevel: "Level",
  sunburstTableValue: "Value",
  sunburstTableShare: "Share of the total",
  sankeyTableSource: "From",
  sankeyTableTarget: "To",
  sankeyTableValue: "Value",
  sankeySessions: "Sessions",
  sankeyFlow: "Flow",
  sankeyNodeValue: (formatted, count) => `${formatted} ${count === 1 ? "session" : "sessions"}`,
  sankeyLinkTitle: (source, target) => `${source} → ${target}`,
  funnelChartSummary: (stages) => `Funnel chart with ${enStages(stages)}.`,
  funnelChartHint:
    "Use the arrow keys to move between the stages, Home and End for the first and last, and Escape to leave.",
  funnelChartNeedsName: "A funnel chart needs a name: give it aria-label or aria-labelledby.",
  funnelChartStage: "Stage",
  funnelChartValue: "Value",
  funnelChartShare: "Share",
  heatmapChartDate: (month, day, year) => `${month} ${enOrdinal(day)} ${year}`,
  heatmapChartContributions: (formatted, count) =>
    `${formatted} ${count === 1 ? "contribution" : "contributions"}`,
  heatmapChartSummary: (days, total) => `Heatmap chart: ${total} over ${enDays(days)}.`,
  heatmapChartHint:
    "Use the arrow keys to move from day to day, Home and End to jump to the first and last day, and Escape to leave.",
  heatmapChartNeedsName: "A Heatmap chart needs a name: give it aria-label or aria-labelledby.",
  heatmapChartLevel: (level, top) => `level ${enCount.format(level)} of ${enCount.format(top)}`,
  heatmapChartAnnouncement: (weekday, date, contributions, level) =>
    `${weekday}, ${date}: ${contributions}, ${level}`,
  heatmapChartDateColumn: "Date",
  heatmapChartCountColumn: "Contributions",
  heatmapChartValueColumn: "Value",
  ganttChartNeedsName: "A Gantt chart needs a name: give it aria-label or aria-labelledby.",
  ganttToday: "Today",
  ganttTodayBack: (label) => `${label}, back to today`,
  ganttTodayShow: (label, period) => `${label}, show ${period}`,
  ganttTodayHide: (label, period) => `${label}, hide ${period}`,
  ganttPreviousWeek: "previous week",
  ganttScaleLabel: "Time scale",
  table: enTable,
  trace: { opensInNewTab: "(opens in a new tab)" },
  markdown: {
    opensInNewTab: "(opens in a new tab)",
    table: "Table",
    taskDone: "Done",
    taskTodo: "Not done",
  },
  message: {
    you: "You",
    assistant: "Assistant",
    actions: "Message actions",
    copy: "Copy",
    copied: "Copied",
    goodResponse: "Good response",
    badResponse: "Bad response",
    versions: "Versions",
    previousVersion: "Previous version",
    nextVersion: "Next version",
    versionOf: (position, total) => `Version ${position} of ${total}`,
    pending: "Waiting for a reply",
    error: "Something went wrong.",
    stopped: "Stopped.",
  },
  bubble: {
    edited: "Edited",
    sending: "Sending",
    sent: "Sent",
    delivered: "Delivered",
    read: "Read",
    failed: "Failed to send",
    typing: "Typing",
    typingBy: (name) => `${name} is typing`,
    replyTo: (author) => `Replying to ${author}`,
    reactionCount: (label, count) => `${label}, ${count}`,
  },
  messageScroller: { label: "Conversation", jumpToLatest: "Jump to latest" },
  promptInput: { label: "Message", placeholder: "Write a message", send: "Send", stop: "Stop" },
  attachment: {
    list: "Attachments",
    remove: (name) => `Remove ${name}`,
    uploading: (name) => `Uploading ${name}`,
    failed: "Upload failed",
  },
  reasoning: {
    thinking: "Thinking",
    thought: "Thought",
    thoughtFor: (duration) => `Thought for ${duration}`,
    answerNow: "Answer now",
  },
  tool: {
    pending: "Preparing",
    approval: "Wants to run",
    running: "Running",
    done: "Ran",
    error: "Failed to run",
    denied: "Denied running",
    inputLabel: "Input",
    outputLabel: "Output",
    errorLabel: "Error",
  },
  confirmation: {
    requested: "Allow running",
    approved: "Allowed running",
    denied: "Denied running",
    question: "?",
    allow: "Allow",
    alwaysAllow: "Always allow",
    deny: "Deny",
    alwaysAllowed: "Always allowed",
    answerAllowed: "Allowed",
    answerDenied: "Denied",
    grants: "Always allowed",
    noGrants: "Nothing is allowed for good. Each call will ask.",
    revoke: "Revoke",
    revokeAll: "Revoke all",
    revoked: (name) => `Revoked: ${name}`,
    revokedAll: "All permissions revoked",
  },
  plan: {
    title: "Plan",
    progress: (done, total) => `${done} of ${total}`,
    todo: "To do",
    completed: "Completed",
    pending: "Not started",
    running: "In progress",
    done: "Done",
    error: "Failed",
    run: "Run",
    moveUp: "Move up",
    moveDown: "Move down",
    remove: "Remove",
    moved: (place, total) => `Moved to ${place} of ${total}`,
    removed: "Step removed",
  },
  terminal: {
    running: "Running",
    done: "Ran",
    error: "Failed",
    exit: (code) => `exit ${code}`,
    noOutput: "No output",
  },
  stackTrace: {
    frames: (count) => enFrames(count),
    showInternal: (count) => `Show ${enFrames(count)} from libraries`,
    hideInternal: (count) => `Hide ${enFrames(count)} from libraries`,
    copy: "Copy stack",
    copied: "Copied",
    copyFailed: "Could not copy",
    error: "Error",
    noFrames: "No frames were written",
  },
  context: {
    title: "Context window",
    label: (percent) => `Context window, ${percent} used`,
    of: (used, limit) => `${used} of ${limit} tokens`,
    usedShare: (percent) => `${percent} used`,
    left: (remaining) => `${remaining} left`,
    full: "The window is full",
    input: "Input",
    output: "Output",
    reasoning: "Reasoning",
    cachedInput: "Cached input",
    cacheWrite: "Cache write",
    cost: "Cost",
  },
  citation: {
    heading: (count) => enSources(count),
    more: (count) => `+${enCount.format(count)}`,
    opensInNewTab: "(opens in a new tab)",
    quoted: "Quoted passage",
  },
  suggestions: { label: "Suggested prompts" },
  modelPicker: {
    label: (name) => `Model: ${name}`,
    choose: "Choose a model",
    search: "Search models",
    effort: "Effort",
    selected: "Selected",
    efforts: { minimal: "Minimal", low: "Low", medium: "Medium", high: "High", max: "Max" },
  },
  question: {
    asking: "Question",
    submit: "Send answer",
    skip: "Skip",
    other: "Other",
    otherLabel: "Your answer",
    otherPlaceholder: "Write your answer",
    answered: "Answered",
    skipped: "Skipped",
    answer: "Answer",
    join: ", ",
    risk: { low: "Low risk", medium: "Medium risk", high: "High risk" },
    recommended: "Recommended",
    undo: "Undo",
    chose: (label) => `You chose ${label}`,
    undone: "Answer undone",
  },
  voice: {
    states: { idle: "Idle", listening: "Listening", speaking: "Speaking", processing: "Thinking" },
  },
  voiceNote: {
    record: "Record a voice message",
    recording: "Recording",
    discard: "Discard recording",
    send: "Send voice message",
  },
  agentStatus: {
    phases: {
      idle: "Idle",
      thinking: "Thinking",
      working: "Working",
      waiting: "Waiting for you",
      paused: "Paused",
      done: "Done",
      error: "Failed",
    },
    turn: { agent: "Agent's move", you: "Your move" },
    stop: "Stop",
    resume: "Resume",
    nearBudget: "Close to the budget",
    overBudget: "Over the budget",
    tookSeconds: (seconds) => `Took ${seconds} ${seconds === 1 ? "second" : "seconds"}`,
  },
  activity: {
    label: "Activity",
    verbs: {
      read: "Read",
      write: "Wrote",
      command: "Ran",
      search: "Searched",
      network: "Fetched",
      other: "Used",
    },
    kinds: {
      read: "Reads",
      write: "Writes",
      command: "Commands",
      search: "Searches",
      network: "Requests",
      other: "Other",
    },
    status: { running: "Running", error: "Failed", denied: "Denied", undone: "Undone" },
    total: (count) => `Actions: ${count}`,
    failed: (count) => `Failed: ${count}`,
    undone: (count) => `Undone: ${count}`,
    problemsOnly: "Problems only",
    undo: "Undo",
    empty: "Nothing has happened yet.",
    noMatch: "No actions match the filters.",
  },
  diffReview: {
    label: "Review changes",
    keep: "Keep",
    reject: "Reject",
    kept: "Kept",
    rejected: "Rejected",
    undecided: "Not decided",
    keepAll: "Keep all",
    rejectAll: "Reject all",
    keepFile: "Keep this file",
    changes: (count) => `Changes: ${count}`,
    keptCount: (count) => `Kept: ${count}`,
    rejectedCount: (count) => `Rejected: ${count}`,
    apply: (kept, total) => `Apply ${kept} of ${total}`,
    hunk: (place, total, path) => `Change ${place} of ${total} in ${path}`,
    added: "Added",
    removed: "Removed",
    hint: "On a change, press Y to keep it, N to reject it, and J or K to move to the next or the one before.",
    empty: "No changes to review.",
  },

  ganttWeek: "Week",
  ganttMonth: "Month",
  ganttRange: (from, to) => `${from} to ${to}`,
  ganttFrom: (date) => `From ${date}`,
  ganttDay: (day, month) => `${month} ${day}`,
  ganttWeekday: (weekday, date) => `${weekday}, ${date}`,
  ganttWeekdayDay: (weekday, day) => `${weekday} ${day}`,
  ganttActive: "Active",
  ganttOpenEnded: "Open-ended",
  ganttPercent: (percent) => `${enCount.format(percent)}%`,
  ganttRemoveDependency: "Remove dependency",
  ganttDragDependency: "Drag to add dependency",
  ganttTaskColumn: "Task",
  ganttStatusColumn: "Status",
  ganttStartColumn: "Start",
  ganttEndColumn: "End",
  ganttProgressColumn: "Progress",
  ganttDependsColumn: "Depends on",
  ganttSummary: (tasks, from, to) => `${enTasks(tasks)}, from ${from} to ${to}.`,
  ganttKeyboardHint:
    "Use the up and down arrow keys to move between tasks, the left and right arrow keys between the bars of a task, Home and End to jump to the first and last task, Enter to select a bar, and Escape to leave.",
  ganttAnnouncement: (name, kind, start, end, percent, selected) =>
    [
      name,
      kind,
      end === null ? `from ${start}, open-ended` : `${start} to ${end}`,
      percent === null ? null : `${enCount.format(percent)}% done`,
      selected ? "selected" : null,
    ]
      .filter(Boolean)
      .join(", "),
  ganttSelected: (name) => `${name} selected`,
  ganttTableWindow: (from, to, total) =>
    `The tasks of rows ${enCount.format(from)} to ${enCount.format(to)} of ${enCount.format(total)}`,
  choroplethChartRoleDescription: "map",
  choroplethChartSummary: (count, formatted) =>
    `Map chart of ${formatted} ${count === 1 ? "region" : "regions"}.`,
  choroplethChartHint:
    "Use the arrow keys to move from region to region, Home and End for the first and last by name, and Escape to leave.",
  choroplethChartZoomHint: "Plus and minus zoom the map, and 0 puts it back.",
  choroplethChartFocusHint: "Enter zooms to the region, and Escape zooms back out.",
  choroplethChartNeedsName:
    "A Choropleth chart needs a name: give it aria-label or aria-labelledby.",
  choroplethChartValue: "Value",
  choroplethChartLocation: "Location",
  choroplethChartRegionColumn: "Region",
  choroplethChartFeature: (number) => `Region ${number}`,
  choroplethChartMarkerColumn: "Places marked on the map",
  choroplethChartZoomIn: "Zoom in",
  choroplethChartZoomOut: "Zoom out",
  choroplethChartZoomReset: "Reset zoom",
  choroplethChartZoomControls: "Map zoom",
  choroplethChartZoomLevel: (percent) => `Zoom ${percent}`,
  choroplethChartFocused: (name) => `Zoomed to ${name}`,
  choroplethChartOverview: "Showing the whole map",
  choroplethChartRegionNames: { CN: "China", PS: "Palestine" },
  dateBefore: (date) => `Choose a date on or after ${date}.`,
  dateAfter: (date) => `Choose a date on or before ${date}.`,
  timeBefore: (time) => `Choose a time at or after ${time}.`,
  timeAfter: (time) => `Choose a time at or before ${time}.`,
  datePresets: "Shortcuts",
  presetToday: "Today",
  presetTomorrow: "Tomorrow",
  presetYesterday: "Yesterday",
  presetNextWeek: "In a week",
  presetLast7Days: "Last 7 days",
  presetLast30Days: "Last 30 days",
  presetThisMonth: "This month",
  presetLastMonth: "Last month",
  selectPlaceholder: "Select an option",
  noResults: "No results",
  resultsCount: "{n} results",
  expandingSearchRecent: "Recent",
  expandingSearchResults: "Search results",
  expandingSearchEmptyHint: "Try a shorter word or check the spelling.",
  expandingSearchError: "The search failed. Try again.",
  selectAll: "Select all",
  clearSelection: "Clear selection",
  selectedMore: "{n} more",
  createOption: "Create “{query}”",
  removeChip: "Remove {label}",
  showOptions: "Show options",
  selectRemoved: "{label} removed",
  morphSelectChosen: "{label} selected",
  emailSuggestions: "Email suggestions",
  inputSuggestions: "Suggestions",
  tagInputLabel: "Tags",
  tagAdded: "Added tag {label}",
  tagsAdded: "Added {n} tags",
  tagRemoved: "Removed tag {label}",
  tagsCleared: "All tags removed",
  tagDuplicate: "{label} is already added",
  tagInvalid: "{label} is not valid",
  tagNotListed: "{label} is not in the list",
  tagLimitReached: "You reached the limit of {max} tags",
  tagsHiddenMore: "Show {n} more tags",
  tagCreate: "Add “{label}”",
  tagInputPlaceholder: "Add a tag",
  tagInputHint:
    "Press Enter to add a tag. Press Backspace to select the last tag, and again to remove it.",
  tooltipPlainText:
    "A TooltipContent holds plain text only. A link or a button inside it cannot be reached with the keyboard: use a Popover.",
  controlNeedsLabel: "An Input or Textarea needs a visible label or an aria-label.",
  fieldOptional: "(optional)",
  fileDropzone: {
    title: "Drag files here, or click to browse",
    titleOne: "Drag a file here, or click to browse",
    titleActive: "Release to add",
    titleReject: "These files can't be added",
    chooseFiles: "Choose files",
    chooseFile: "Choose a file",
    replaceFile: "Replace file",
    addMore: "Add more files",
    noFile: "No file chosen",
    dropAnywhere: "Drop files anywhere to add them",
    join: (items) => enList.format(items),
    accepted: (types) => `Accepts ${types}`,
    maxSize: (size) => `Up to ${size} each`,
    minSize: (size) => `At least ${size} each`,
    maxFiles: (max) => `Up to ${enFiles(max)}`,
    maxTotal: (size) => `${size} in total`,
    kinds: { image: "images", video: "video", audio: "audio", text: "text" },
    units: { b: "B", kb: "KB", mb: "MB", gb: "GB", tb: "TB" },
    reasons: {
      type: "This type of file isn't allowed",
      tooLarge: (max) => `Larger than ${max}`,
      tooSmall: (min) => `Smaller than ${min}`,
      tooMany: (max) => `Only ${enFiles(max)} allowed`,
      duplicate: "Already added",
      total: (max) => `The total would go over ${max}`,
    },
    listLabel: "Selected files",
    rejectedLabel: "Files that were not added",
    dismiss: "Dismiss",
    remove: (name) => `Remove ${name}`,
    cancelUpload: (name) => `Cancel the upload of ${name}`,
    retry: "Retry",
    retryFile: (name) => `Retry the upload of ${name}`,
    progressLabel: (name) => `Uploading ${name}`,
    status: { pending: "Waiting", uploading: "Uploading", done: "Uploaded", failed: "Failed" },
    failedWith: (reason) => `Failed: ${reason}`,
    uploadFailed: "The upload failed",
    announce: {
      added: (count, names) => `${enFiles(count)} added: ${names}.`,
      rejected: (count) => `${enFiles(count)} not added.`,
      removed: (name) => `${name} removed.`,
      uploaded: (name) => `${name} uploaded.`,
      failed: (name, reason) => `${name} failed to upload: ${reason}.`,
      allUploaded: (count) => (count === 1 ? "File uploaded." : `All ${enFiles(count)} uploaded.`),
      someFailed: (done, failed) => `${enFiles(done)} uploaded, ${failed} failed.`,
      more: (count) => `and ${enCount.format(count)} more`,
    },
  },
  fieldErrors: {
    valueMissing: {
      text: "This field is required",
      checkbox: "Check this box to continue",
      radioGroup: "Choose one option",
      checkboxGroup: "Choose at least one option",
      select: "Choose an option from the list",
      file: "Choose a file",
    },
    typeMismatch: {
      email: "Enter a valid email address",
      url: "Enter a valid URL",
      other: "The value you entered isn't valid",
    },
    patternMismatch: (title) =>
      title ? `Match the requested format: ${title}` : "Match the requested format",
    tooShort: (n) =>
      enCount.category(n) === "one"
        ? `Enter at least ${enCount.format(n)} character`
        : `Enter at least ${enCount.format(n)} characters`,
    tooLong: (n) =>
      enCount.category(n) === "one"
        ? `Use no more than ${enCount.format(n)} character`
        : `Use no more than ${enCount.format(n)} characters`,
    rangeUnderflow: (min) => `Value must be ${min} or more`,
    rangeOverflow: (max) => `Value must be ${max} or less`,
    stepMismatch: (low, high) => `Enter a valid value; the two nearest are ${low} and ${high}`,
    stepMismatchFallback: "Enter a valid value",
    badInput: { number: "Enter a valid number", other: "Enter a valid value" },
  },
};

export const ar: Messages = {
  loading: "جارٍ التحميل",
  done: "تم",
  tryAgain: "حاول مرة أخرى",
  confirmByPerson: "يجب أن يؤكد شخص هذا الإجراء",
  holdButtonHint: "اضغط مطوّلًا للتأكيد",
  holdButtonShort: "استمر بالضغط",
  holdButtonAgain: "اضغط مجددًا",
  doubtSure: "متأكد؟",
  doubtLast: "لا تراجع بعدها. متأكد؟",
  revealHoldHint: "اضغط مطوّلًا للإظهار",
  revealShow: "إظهار {label}",
  slideConfirm: "اسحب للتأكيد",
  slideHint: "اسحب إلى النهاية، أو استخدم مفاتيح الأسهم",
  splitMenuFor: "خيارات أخرى: {action}",
  splitMenu: "خيارات أخرى",
  confirmButtonPrompt: "هل أنت متأكد؟",
  confirmButtonConfirm: "تأكيد",
  confirmButtonCancel: "إلغاء",
  confirmButtonPending: "جارٍ التنفيذ…",
  confirmButtonDone: "تم",
  confirmButtonError: "تعذّر الإكمال",
  confirmButtonRetry: "إعادة المحاولة",
  confirmButtonUndo: "تراجع",
  confirmButtonUndoing: "جارٍ الاستعادة…",
  confirmButtonAsk: "{prompt} اختر {confirm} أو اضغط Esc للإلغاء.",
  confirmButtonAskHold: "{prompt} اضغط مطوّلًا على {confirm} أو اضغط Esc للإلغاء.",
  confirmButtonHold: "اضغط مطوّلًا",
  confirmButtonHoldShort: "أطل الضغط للتأكيد",
  confirmButtonUndoAvailable: "التراجع متاح",
  confirmButtonCountdown: "يبدأ خلال",
  confirmButtonCounting: "{label} {n}. اضغط إلغاء أو Esc للإيقاف.",
  confirmButtonCancelled: "أُلغي",
  confirmButtonUndone: "تم التراجع",
  iconButtonNeedsLabel: "يحتاج الزر الذي يحوي أيقونة فقط إلى aria-label.",
  groupNeedsLabel: "تحتاج مجموعة الأزرار إلى aria-label أو aria-labelledby.",
  floatGroupNeedsLabel: "تحتاج المجموعة العائمة إلى aria-label أو aria-labelledby.",
  toggleNeedsLabel: "يحتاج زر التبديل الذي يحوي أيقونة فقط إلى aria-label.",
  toggleGroupNeedsLabel: "تحتاج مجموعة أزرار التبديل إلى aria-label أو aria-labelledby.",
  toolbarNeedsLabel: "يحتاج شريط الأدوات إلى aria-label أو aria-labelledby.",
  segmentedNeedsName:
    "يحتاج المقسَّم (Segmented) إلى aria-label أو aria-labelledby أو تسمية Field ليُعرف اسمه.",
  segmentedItemNeedsLabel: "يحتاج عنصر المقسَّم الذي يحوي أيقونة فقط إلى aria-label.",
  badgeNeedsLabel: "تحتاج الشارة التي تحوي أيقونة فقط إلى aria-label.",
  badgeStatusNeedsText: "تحتاج شارة الحالة إلى نص ظاهر: اللون والأيقونة وحدهما لا يكفيان.",
  badgeRemove: "إزالة",
  badgeRemoveInLink:
    "لا يمكن أن تكون الشارة التي صارت رابطًا عبر render ذات onRemove: لا يوضع زر داخل رابط.",
  avatarBadgeNeedsLabel: "تحتاج شارة الصورة الرمزية إلى label: اللون وحده لا يقول الحالة.",
  avatarGroupNeedsLabel: "تحتاج مجموعة الصور الرمزية إلى aria-label أو aria-labelledby.",
  avatarShowMore: "عرض المزيد +{n}",
  avatarShowFewer: "عرض أقل",
  clear: "مسح",
  search: "بحث",
  openLink: "فتح الرابط",
  invalidUrl: "أدخل رابطًا صالحًا",
  countryCode: "مفتاح الدولة",
  searchCountries: "ابحث عن دولة أو مفتاح",
  noCountries: "لا توجد دولة مطابقة",
  commonCountries: "الأكثر استخدامًا",
  otherCountries: "باقي الدول",
  callNumber: "اتصال بهذا الرقم",
  whatsappChat: "فتح محادثة في واتساب",
  invalidPhone: "أدخل رقم هاتف صالحًا",
  increase: "زيادة",
  decrease: "إنقاص",
  invalidNumber: "أدخل رقمًا صالحًا",
  numberRange: (min, max) =>
    min !== undefined && max !== undefined
      ? `أدخل رقمًا من ${min} إلى ${max}`
      : min !== undefined
        ? `أدخل رقمًا لا يقل عن ${min}`
        : `أدخل رقمًا لا يزيد على ${max}`,
  scrubSet: (text) => `تم الضبط على ${text}`,
  scrubCanceled: (text) => `عودة إلى ${text}`,
  showPassword: "إظهار كلمة المرور",
  capsLockOn: "مفتاح الأحرف الكبيرة (Caps Lock) مفعّل",
  generatePassword: "توليد كلمة مرور",
  copyPassword: "نسخ كلمة المرور",
  copiedPassword: "تم النسخ",
  codeCopy: "نسخ الكود",
  codeCopied: "تم نسخ الكود",
  codeCopyFailed: "تعذّر نسخ الكود",
  codeCopyAdded: "نسخ الأسطر المضافة",
  codeCopiedAdded: "تم نسخ الأسطر المضافة",
  codeSource: "الكود المصدري",
  codeLabel: (name) => `الكود المصدري: ${name}`,
  codeShowAll: (lines) => `عرض كل الأسطر (${arCount.format(lines)})`,
  codeShowLess: "عرض أسطر أقل",
  codeFold: "إخفاء الكود",
  codeUnfold: "إظهار الكود",
  codeDownload: "تنزيل الكود",
  codeWrap: "التفاف الأسطر",
  codeWriting: "قيد الكتابة",
  codeReady: "جاهز",
  codePackageManager: "مدير الحزم",
  codePrompt: "الموجّه",
  codeAdded: "مضاف: ",
  codeRemoved: "محذوف: ",
  passwordStrength: "قوة كلمة المرور",
  strengthLevels: ["ضعيفة", "مقبولة", "جيدة", "قوية"],
  passwordMatches: "كلمتا المرور متطابقتان",
  passwordMismatch: "كلمتا المرور غير متطابقتين",
  passwordWeak: "اختر كلمة مرور أقوى",
  passwordRules: "كلمة المرور لا تستوفي الشروط",
  passwordRequirements: "شروط كلمة المرور",
  ruleLength: (n) => {
    const category = arCount.category(n);
    if (category === "one") return "حرف واحد على الأقل";
    if (category === "two") return "حرفان على الأقل";
    if (category === "few") return `${arCount.format(n)} أحرف على الأقل`;
    return `${arCount.format(n)} حرفًا على الأقل`;
  },
  ruleLower: "حرف صغير (إنجليزي)",
  ruleUpper: "حرف كبير (إنجليزي)",
  ruleNumber: "رقم",
  ruleSymbol: "رمز",
  ruleMet: "مستوفى",
  ruleUnmet: "غير مستوفى",
  verificationCode: "رمز التحقق",
  resendCode: "إعادة إرسال الرمز",
  resendIn: (time) => `إعادة إرسال الرمز بعد ${time}`,
  dateLabel: "التاريخ",
  timeLabel: "الوقت",
  startDate: "تاريخ البداية",
  endDate: "تاريخ النهاية",
  chooseDate: "اختيار التاريخ",
  clearDate: "مسح التاريخ",
  calendarLabel: "التقويم",
  previousMonth: "الشهر السابق",
  nextMonth: "الشهر التالي",
  monthLabel: "الشهر",
  yearLabel: "السنة",
  dayUnit: "يوم",
  monthUnit: "شهر",
  yearUnit: "سنة",
  invalidDate: "أدخل تاريخًا صحيحًا.",
  dateUnavailable: "هذا التاريخ غير متاح.",
  dateNotAllowed: "أدخل تاريخًا يمكن اختياره.",
  slotDays: "اختر يومًا",
  slotTimes: (date) => `اختر وقتًا في ${date}`,
  earlierDays: "الأيام السابقة",
  laterDays: "الأيام التالية",
  slotChooseDay: "اختر يومًا لتظهر أوقاته.",
  slotNoDays: "لا توجد أيام للاختيار منها.",
  // one and two have a word of their own; three to ten take the plural of the noun, and from
  // eleven on the noun is singular again, after the number.
  slotsAvailable: (n) => {
    const category = arCount.category(n);
    if (category === "one") return "مكان واحد متاح";
    if (category === "two") return "مكانان متاحان";
    if (category === "few") return `${arCount.format(n)} أماكن متاحة`;
    return `${arCount.format(n)} مكانًا متاحًا`;
  },
  slotFull: "مكتمل",
  carouselRole: "عرض شرائح",
  carouselSlideRole: "شريحة",
  carouselSlide: (n, total) => `${arCount.format(n)} من ${arCount.format(total)}`,
  carouselPrevious: "الشريحة السابقة",
  carouselNext: "الشريحة التالية",
  carouselPlay: "تشغيل العرض",
  carouselPause: "إيقاف العرض مؤقتًا",
  carouselIndicators: "اختر شريحة",
  carouselGoTo: (n) => `الانتقال إلى الشريحة ${arCount.format(n)}`,
  paginationLabel: "ترقيم الصفحات",
  paginationPrevious: "الصفحة السابقة",
  paginationNext: "الصفحة التالية",
  paginationFirst: "الصفحة الأولى",
  paginationLast: "الصفحة الأخيرة",
  paginationPreviousText: "السابق",
  paginationNextText: "التالي",
  paginationFirstText: "الأولى",
  paginationLastText: "الأخيرة",
  paginationPage: (n) => `الصفحة ${n}`,
  paginationStatus: (page, count) => `الصفحة ${page} من ${count}`,
  paginationSummary: (from, to, total) => `عرض ${from}–${to} من ${total}`,
  paginationNoItems: "لا توجد عناصر",
  paginationPageSize: "عدد العناصر في الصفحة",
  paginationGoto: "اذهب إلى صفحة",
  paginationGotoSubmit: "انتقال",
  paginationJump: (n) => `القفز إلى الصفحة ${n}`,
  breadcrumbLabel: "مسار التنقل",
  breadcrumbShowHidden: "عرض المسار المخفي",
  breadcrumbMore: "المزيد",
  sliderMinimum: "الحد الأدنى",
  sliderMaximum: "الحد الأقصى",
  sliderRangeStart: "بداية المدى",
  sliderRangeEnd: "نهاية المدى",
  sliderThumb: (n, total) => `${arCount.format(n)} من ${arCount.format(total)}`,
  sliderLookFallback:
    "الشكل المضمَّن أفقي، وشكل strip زوج مقبضين على مسار أفقي، والمسطرة مقبض واحد على مسار أفقي، والشريط الذي له أبناء يبقى على شكله الافتراضي.",
  meterNeedsName: "يحتاج المقياس (Meter) إلى label أو aria-label ليقرأه قارئ الشاشة.",
  countdownLabel: "الوقت المتبقي",
  countdownComplete: "انتهى الوقت",
  countdownOvertime: "متأخر",
  countdownNeedsTarget:
    "يحتاج العدّ التنازلي (Countdown) إلى to أو duration، أو إلى controller فيه أحدهما.",
  countdownUnit: (unit, style) =>
    style === "short"
      ? { days: "ي", hours: "س", minutes: "د", seconds: "ث" }[unit]
      : { days: "أيام", hours: "ساعات", minutes: "دقائق", seconds: "ثوانٍ" }[unit],
  // one and two have a word of their own, three to ten take the plural of the noun, and from
  // eleven on the noun is singular again, after the number.
  countdownCount: (unit, n) => {
    const nouns = {
      days: ["يوم واحد", "يومان", "أيام", "يومًا"],
      hours: ["ساعة واحدة", "ساعتان", "ساعات", "ساعة"],
      minutes: ["دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة"],
      seconds: ["ثانية واحدة", "ثانيتان", "ثوانٍ", "ثانية"],
    }[unit];
    const category = arCount.category(n);
    if (category === "one") return nouns[0]!;
    if (category === "two") return nouns[1]!;
    if (category === "few") return `${arCount.format(n)} ${nouns[2]}`;
    return `${arCount.format(n)} ${nouns[3]}`;
  },
  // The conjunction is written against the word it introduces.
  countdownJoin: (items) => items.join(" و"),
  countdownRemaining: (text) => `المتبقي ${text}`,
  countdownOverdue: (text) => `التأخير ${text}`,
  // The noun follows the count it comes after: one and two have a word of their own, three to ten
  // take the plural, and from eleven on it is singular again.
  ratingStars: (value, max) => {
    const category = arCount.category(max);
    const noun =
      category === "one"
        ? "نجمة"
        : category === "two"
          ? "نجمتين"
          : category === "few"
            ? "نجوم"
            : "نجمة";
    return `${arCount.format(value)} من ${arCount.format(max)} ${noun}`;
  },
  ratingReadOnly: (value, max) => `التقييم ${arCount.format(value)} من ${arCount.format(max)}`,
  ratingOutOf: (value, max) => `${arCount.format(value)} من ${arCount.format(max)}`,
  ratingCount: (n) => {
    const category = arCount.category(n);
    if (category === "one") return "تقييم واحد";
    if (category === "two") return "تقييمان";
    if (category === "few") return `${arCount.format(n)} تقييمات`;
    return `${arCount.format(n)} تقييمًا`;
  },
  ratingNeedsName:
    "يحتاج التقييم (Rating) إلى aria-label أو aria-labelledby أو تسمية Field ليكون له اسم.",
  signatureLabel: "التوقيع",
  signatureNone: "لا يوجد توقيع",
  signatureSigned: "تم التوقيع",
  signatureHint: "وقّع هنا",
  signatureUndo: "تراجع",
  signatureRedo: "إعادة",
  signatureClear: "مسح",
  signatureInkGroup: "لون الحبر",
  signatureInkInk: "حبر أسود",
  signatureInkBlue: "حبر أزرق",
  signatureInkViolet: "حبر بنفسجي",
  signatureInkRed: "حبر أحمر",
  signatureWidthGroup: "سماكة القلم",
  signatureWidthFine: "رفيع",
  signatureWidthMedium: "متوسط",
  signatureWidthBold: "عريض",
  signatureSavePng: "حفظ PNG",
  signatureSaveSvg: "حفظ SVG",
  signatureKeys:
    "ارسم بالفأرة أو بإصبعك أو بالقلم. اضغط Ctrl أو ⌘ مع Z للتراجع، وأضف Shift للإعادة، واضغط Delete للمسح.",
  signatureAdded: "أُضيف التوقيع",
  signatureCleared: "تم مسح التوقيع",
  signatureUndone: "تم التراجع",
  signatureRedone: "تمت الإعادة",
  signatureRequired: "وقّع قبل المتابعة.",
  signatureTypeInstead: "لا تستطيع الرسم؟ اكتب اسمك بدلًا من ذلك",
  signatureDrawInstead: "ارسم بدلًا من ذلك",
  signatureTypeLabel: "اكتب اسمك",
  signatureTypePlaceholder: "الاسم الكامل",
  waterfallNeedsName: "يحتاج الشلال (Waterfall) إلى aria-label أو aria-labelledby ليُسمّى.",
  waterfallName: "الاسم",
  waterfallTimeline: "المحور الزمني",
  waterfallEmpty: "لا توجد مقاطع لعرضها.",
  waterfallBarLabel: (start, duration) => `يبدأ عند ${start} ويستمر ${duration}`,
  timelineNeedsName:
    "يحتاج الخط الزمني (Timeline) إلى aria-label أو aria-labelledby ليكون قائمة لها اسم.",
  timelineStatus: (status) => ({ complete: "مكتمل", current: "جارٍ", upcoming: "قادم" })[status],
  treeNeedsName: "تحتاج الشجرة (Tree) إلى aria-label أو aria-labelledby لتُسمّى.",
  treeLoading: (label) => `جارٍ تحميل ${label}`,
  treeLoadFailed: (label) => `تعذّر تحميل ${label}. حاول مرة أخرى.`,
  treeExpanded: "مفتوح",
  treeCollapsed: "مغلق",
  scrollAreaToEnd: "الانتقال إلى النهاية",
  popoverClose: "إغلاق",
  menubar: "شريط القوائم",
  navigationMenu: "التنقل الرئيسي",
  menuPending: "ما زال العمل جاريًا",
  commandSearch: "البحث في الأوامر",
  commandPlaceholder: "اكتب أمرًا أو ابحث",
  commandPalette: "لوحة الأوامر",
  commandPending: "ما زال العمل جاريًا",
  commandError: "تعذّر تحميل النتائج",
  commandPages: "الصفحات المفتوحة",
  triggerMenuPending: "ما زال العمل جاريًا",
  triggerMenuError: "تعذّر تحميل الاقتراحات",
  triggerMenuKeys: "استخدم السهمين لأعلى ولأسفل للتنقل، وEnter للاختيار",
  mentionLimit: "يمكنك الإشارة إلى {n} كحد أقصى",
  mentionDuplicate: "{name} مذكور بالفعل",
  mentionKind: "إشارة",
  mentionAdded: "مذكور",
  mentionFull: "بلغتَ الحد",
  popoverHoverPreview:
    'النافذة المنبثقة ذات trigger="hover" معاينة لرابط: ليس فيها جزء إغلاق ولا زر إغلاق ولا اختصار. استخدم النافذة المنبثقة بالنقر لهذه.',
  dialogClose: "إغلاق",
  toastRegion: "الإشعارات",
  toastClose: "إغلاق",
  toastPending: "ما زال العمل جاريًا",
  undoToastRegion: "التراجع",
  undoToastUndo: "تراجع",
  undoToastUndoing: "جارٍ التراجع…",
  undoToastItems: arItems,
  undoToastDone: (kind, items) => `${arUndoVerbs[kind] ?? "تم تحديث"} ${items}`,
  undoToastJoin: arUndoJoin,
  undoToastRestored: (items) => `تمت استعادة ${items}`,
  undoToastUndoFailed: "تعذّر التراجع. حاول مرة أخرى.",
  undoToastCommitFailed: "تعذّر إتمام الإجراء. عادت العناصر إلى القائمة.",
  undoToastWithin: (seconds) => `لديك ${arSeconds(seconds)} للتراجع.`,
  undoToastShortcut: (keys) => `اضغط ${keys} للتراجع.`,
  alertClose: "إغلاق التنبيه",
  alertInfo: "معلومة",
  alertSuccess: "نجاح",
  alertWarning: "تحذير",
  alertDestructive: "خطأ",
  emptyStateNoResultsTitle: "لا توجد نتائج",
  emptyStateNoResultsDescription: "جرّب بحثًا أقصر أو امسح عوامل التصفية.",
  emptyStateNoDataTitle: "لا يوجد شيء هنا بعد",
  emptyStateNoDataDescription: "عندما يتوفر ما يُعرض سيظهر هنا.",
  emptyStateErrorTitle: "حدث خطأ ما",
  emptyStateErrorDescription: "تعذّر التحميل. حاول مرة أخرى بعد قليل.",
  emptyStateOfflineTitle: "أنت غير متصل",
  emptyStateOfflineDescription: "تحقق من اتصالك. سيُحمَّل هذا من جديد عند عودة الاتصال.",
  emptyStateNoAccessTitle: "ليست لديك صلاحية",
  emptyStateNoAccessDescription: "اطلب من المالك أن يمنحك إذنًا لعرض هذا.",
  emptyStateFirstUseTitle: "ابدأ من هنا",
  emptyStateFirstUseDescription: "أنشئ أول عنصر لك ليظهر هنا.",
  inlineEditName: "{label}: {value}. تحرير",
  inlineEditNameUnlabeled: "{value}. تحرير",
  inlineEditEmpty: "فارغ",
  inlineEditSave: "حفظ",
  inlineEditCancel: "إلغاء",
  inlineEditSaving: "جارٍ الحفظ",
  inlineEditSaved: "تم الحفظ",
  inlineEditCanceled: "أُلغي التعديل",
  inlineEditSaveFailed: "تعذّر الحفظ. حاول مرة أخرى.",
  inlineEditRolledBack: "تعذّر الحفظ، فعاد النص السابق.",
  inlineEditRetry: "إعادة المحاولة",
  inlineEditNeedsLabel: "يحتاج التحرير في مكانه إلى تسمية، ليكون لزره وحقله اسم.",
  announcementRegion: "الإعلانات",
  announcementClose: "إغلاق الإعلان",
  announcementPrevious: "الإعلان السابق",
  announcementNext: "الإعلان التالي",
  announcementPause: "إيقاف تدوير الإعلانات",
  announcementPlay: "تدوير الإعلانات",
  announcementInfo: "معلومة",
  announcementSuccess: "خبر سار",
  announcementWarning: "تحذير",
  announcementDestructive: "مهم",
  marqueeRegion: "محتوى متحرك",
  marqueePause: "إيقاف الحركة مؤقتًا",
  marqueePlay: "تشغيل الحركة",
  kbdKeys: {
    command: "كوماند",
    windows: "ويندوز",
    control: "كنترول",
    option: "أوبشن",
    alt: "ألت",
    shift: "شفت",
    enter: "إدخال",
    escape: "هروب",
    tab: "تاب",
    space: "مسافة",
    backspace: "مسح للخلف",
    delete: "حذف",
    arrowUp: "السهم الأعلى",
    arrowDown: "السهم الأسفل",
    arrowLeft: "السهم الأيسر",
    arrowRight: "السهم الأيمن",
    pageUp: "الصفحة السابقة",
    pageDown: "الصفحة التالية",
    home: "البداية",
    end: "النهاية",
    capsLock: "قفل الحروف الكبيرة",
    plus: "زائد",
  },
  kbdThen: "ثم",
  resizableHandle: "تغيير حجم اللوحات",
  drawerClose: "إغلاق",
  drawerHandle: "تغيير حجم الدرج",
  drawerPending: "ما زال العمل جاريًا",
  imageCropper: "قص الصورة",
  imageCropperSelection: "منطقة القص",
  imageCropperSelectionValue: ({ width, height, x, y }) =>
    `${width} × ${height} بكسل، عند ${x}، ${y}`,
  imageCropperHandleValue: ({ width, height }) => `${width} × ${height} بكسل`,
  imageCropperSelectionRole: "منطقة قص",
  imageCropperHandleRole: "مقبض تغيير الحجم",
  imageCropperHandle: {
    n: "الحافة العليا",
    e: "الحافة اليمنى",
    s: "الحافة السفلى",
    w: "الحافة اليسرى",
    ne: "الزاوية العليا اليمنى",
    nw: "الزاوية العليا اليسرى",
    se: "الزاوية السفلى اليمنى",
    sw: "الزاوية السفلى اليسرى",
  },
  imageCropperZoom: "التكبير",
  imageCropperZoomIn: "تكبير",
  imageCropperZoomOut: "تصغير",
  imageCropperRotate: "تدوير مع عقارب الساعة",
  imageCropperRotateBack: "تدوير عكس عقارب الساعة",
  imageCropperFlipHorizontal: "قلب أفقي",
  imageCropperFlipVertical: "قلب عمودي",
  imageCropperReset: "إعادة الضبط",
  imageCropperSave: "قص",
  imageCropperRatios: "نسبة العرض إلى الارتفاع",
  imageCropperRatioFree: "حرّة",
  imageCropperError: "تعذّر تحميل الصورة.",
  imageCropperChoose: "اختر صورة",
  imageCropperEmpty: "اختر صورة لتبدأ القص.",
  colorPicker: "اللون",
  colorChannel: {
    hue: "الصبغة",
    saturation: "التشبّع",
    brightness: "السطوع",
    lightness: "الإضاءة",
    chroma: "النقاء",
    red: "الأحمر",
    green: "الأخضر",
    blue: "الأزرق",
    alpha: "التعتيم",
  },
  colorArea: "مساحة اللون",
  colorAreaRole: "منزلق ثنائي الأبعاد",
  colorAreaValue: (x, y) => `${x}، ${y}`,
  colorInput: "قيمة اللون",
  colorEyeDropper: "التقاط لون من الشاشة",
  colorDone: "تم",
  colorPresets: "ألوان جاهزة",
  colorSaved: "الألوان المحفوظة",
  colorSave: "حفظ هذا اللون",
  colorUnsave: "إزالة هذا اللون من المحفوظة",
  colorFormat: (format) => `مكتوب بصيغة ${format}. غيّر الصيغة`,
  colorContrast: (ratio, grade) => `التباين ${ratio} إلى 1، ${grade}`,
  colorContrastAgainst: "مقابل الخلفية",
  colorGrade: { aaa: "AAA", aa: "AA", aaLarge: "AA للنص الكبير", fail: "لا يجتاز" },
  heatmapNoData: "لا بيانات",
  heatmapLess: "أقل",
  richText: {
    label: "محرر النصوص الغنية",
    placeholder: "اكتب شيئًا…",
    toolbar: "التنسيق",
    loading: "جارٍ تحميل المحرر",
    tools: {
      undo: "تراجع",
      redo: "إعادة",
      block: "نمط النص",
      bold: "غامق",
      italic: "مائل",
      underline: "تسطير",
      strike: "يتوسطه خط",
      code: "كود مضمّن",
      subscript: "تحت السطر",
      superscript: "فوق السطر",
      link: "رابط",
      bulletList: "قائمة نقطية",
      orderedList: "قائمة مرقمة",
      taskList: "قائمة مهام",
      outdent: "تقليل الإزاحة",
      indent: "زيادة الإزاحة",
      blockquote: "اقتباس",
      codeBlock: "كتلة كود",
      horizontalRule: "فاصل",
      align: "المحاذاة",
      direction: "اتجاه النص",
      image: "صورة",
      table: "جدول",
      clear: "مسح التنسيق",
    },
    blocks: {
      paragraph: "فقرة",
      heading1: "عنوان 1",
      heading2: "عنوان 2",
      heading3: "عنوان 3",
      heading4: "عنوان 4",
    },
    alignments: {
      start: "محاذاة إلى البداية",
      center: "توسيط",
      end: "محاذاة إلى النهاية",
      justify: "ضبط",
    },
    directions: {
      ltr: "من اليسار إلى اليمين",
      rtl: "من اليمين إلى اليسار",
      auto: "تلقائي",
    },
    table: {
      insert: "إدراج جدول",
      rowAfter: "إضافة صف بعده",
      columnAfter: "إضافة عمود بعده",
      deleteRow: "حذف الصف",
      deleteColumn: "حذف العمود",
      headerRow: "تبديل صف الرأس",
      delete: "حذف الجدول",
    },
    link: {
      title: "رابط",
      address: "العنوان",
      text: "النص",
      placeholder: "https://example.com",
      apply: "تطبيق",
      remove: "إزالة الرابط",
      added: "أُضيف الرابط",
      removed: "أُزيل الرابط",
      problems: {
        empty: "اكتب عنوانًا",
        invalid: "هذا ليس عنوانًا صالحًا",
        protocol: "هذا النوع من الروابط غير مسموح",
      },
    },
    image: {
      title: "صورة",
      address: "عنوان الصورة",
      alt: "الوصف",
      insert: "إدراج",
      upload: "رفع ملف",
      uploading: "جارٍ الرفع…",
      failed: "تعذّر الرفع. حاول مرة أخرى.",
      invalid: "اكتب عنوانًا يبدأ بـ https://",
      added: "أُضيفت الصورة",
    },
    on: (name) => `${name}: مفعّل`,
    off: (name) => `${name}: غير مفعّل`,
    words: (count) => {
      const category = arCount.category(count);
      if (category === "one") return "كلمة واحدة";
      if (category === "two") return "كلمتان";
      return `${arCount.format(count)} ${category === "few" ? "كلمات" : "كلمة"}`;
    },
    characters: (count) => {
      const category = arCount.category(count);
      if (category === "one") return "حرف واحد";
      if (category === "two") return "حرفان";
      return `${arCount.format(count)} ${category === "few" ? "أحرف" : "حرفًا"}`;
    },
    limit: (count, max) => `${arCount.format(count)} / ${arCount.format(max)}`,
    limitReached: "بلغتَ الحد الأقصى من الأحرف",
    blockHint: "اكتب / لإدراج كتلة",
    slash: { label: "الكتل", empty: "لا توجد كتلة مطابقة" },
    selectionToolbar: "تنسيق التحديد",
  },
  heatmapMore: "أكثر",
  heatmapQuarter: (n) => `الربع ${arCount.format(n)}`,
  heatmapLoading: "جارٍ التحميل",
  chartLoading: "جارٍ تحميل الرسم البياني",
  chartNoData: "لا بيانات للعرض",
  chartNoValue: "لا قيمة",
  chartMoreNotes: (count) => `+${count} أخرى`,
  chartRoleDescription: "رسم بياني",
  chartDataTableCaption: "بيانات هذا الرسم البياني",
  chartTotal: "المجموع",
  chartSummary: (name, series, points, from, to) =>
    `${name}: ${arSeries(series)}، ${arPoints(points)}، من ${from} إلى ${to}.`,
  chartKeyboardHint:
    "استخدم مفاتيح الأسهم للتنقل بين النقاط، وHome وEnd للانتقال إلى الطرفين، وEscape للخروج.",
  chartPointAnnouncement: (label, position, total, values) =>
    `${label}، ${arCount.format(position)} من ${arCount.format(total)}: ${values}`,
  chartLegendLabel: "السلاسل",
  pieChartName: "رسم دائري",
  donutChartName: "رسم حلقي",
  pieChartSummary: (name, slices, total) => `${name}: ${arSlices(slices)}، والمجموع ${total}.`,
  pieChartHint:
    "استخدم مفاتيح الأسهم للتنقل بين الشرائح، وHome وEnd للانتقال إلى الطرفين، وEscape للخروج.",
  pieChartSlice: "الشريحة",
  pieChartValue: "القيمة",
  pieChartShare: "الحصة",
  pieChartTotal: "المجموع",
  pieChartNeedsName: "يحتاج الرسم الدائري إلى اسم: أعطه aria-label أو aria-labelledby.",
  chartSelectionAnnouncement: (from, to) => `تم تحديد المدى من ${from} إلى ${to}`,
  chartSelectionCleared: "تم مسح التحديد",
  chartBrushLabel: "المدى المعروض",
  chartBrushStart: "بداية المدى",
  chartBrushEnd: "نهاية المدى",
  chartBrushRange: (from, to) => `من ${from} إلى ${to}`,
  lineChartName: "رسم بياني خطي",
  lineChartHidden: (name) => `${name} مخفية`,
  chartProfit: "الربح",
  chartLoss: "الخسارة",
  chartProfitLoss: "الربح والخسارة",
  barChartName: "رسم بياني بالأعمدة",
  barChartHint:
    "استخدم مفاتيح الأسهم للتنقل بين الأعمدة، وHome وEnd للانتقال إلى الطرفين، وEscape للخروج.",
  barChartCategory: "الفئة",
  barChartTotal: "المجموع",
  barChartRange: (low, high) => `من ${low} إلى ${high}`,
  barChartNeedsName: "يحتاج الرسم البياني إلى اسم: أعطه aria-label أو aria-labelledby.",
  radialChartName: "رسم بياني شعاعي",
  radialChartHint:
    "استخدم مفاتيح الأسهم للتنقل حول الرسم، وHome وEnd للانتقال إلى الأول والأخير، وEscape للخروج.",
  radialChartCategory: "الفئة",
  radialChartTotal: "المجموع",
  radialChartNeedsName: "يحتاج الرسم البياني إلى اسم: أعطه aria-label أو aria-labelledby.",
  ringChartName: "رسم بياني حلقي",
  ringChartHint:
    "استخدم مفاتيح الأسهم للتنقل بين الحلقات، وHome وEnd للانتقال إلى الأولى والأخيرة، وEscape للخروج.",
  ringChartSummary: (rings) => {
    const category = arCount.category(rings);
    const text =
      category === "one"
        ? "حلقة واحدة"
        : category === "two"
          ? "حلقتان"
          : category === "few"
            ? `${arCount.format(rings)} حلقات`
            : `${arCount.format(rings)} حلقة`;
    return `رسم بياني حلقي: ${text}.`;
  },
  ringChartLabel: "الحلقة",
  ringChartValue: "القيمة",
  ringChartMaximum: "الحد الأقصى",
  ringChartProgress: "التقدم",
  ringChartTotal: "المجموع",
  ringChartNeedsName: "يحتاج الرسم البياني إلى اسم: أعطه aria-label أو aria-labelledby.",
  gaugeChartName: "مقياس",
  gaugeChartTotal: "المجموع",
  gaugeChartFigure: (label, figure) => `${label} ${figure}`,
  gaugeChartReading: (figure, percent) => `${figure}، ${percent} من المقياس`,
  gaugeChartInZone: (reading, zone, zones) => `${reading}، في النطاق ${zone} من ${zones}`,
  gaugeChartZones: (ranges) => `النطاقات: ${ranges}.`,
  gaugeChartZoneRange: (from, to) => `من ${from} إلى ${to}`,
  gaugeChartNeedsName: "يحتاج المقياس إلى اسم: أعطه aria-label أو aria-labelledby أو centerValue.",
  areaChartName: (kind) =>
    kind === "stacked"
      ? "رسم بياني مساحي متراكم"
      : kind === "percent"
        ? "رسم بياني مساحي بالنسب"
        : "رسم بياني مساحي",
  radarChartSummary: (series, metrics) =>
    `رسم بياني راداري: ${arSeries(series)} على ${arMetrics(metrics)}.`,
  radarChartHint:
    "استخدم مفاتيح الأسهم للتنقل بين السلاسل، وHome وEnd للانتقال إلى الطرفين، وEscape للخروج.",
  radarChartNeedsName: "يحتاج الرسم البياني إلى اسم: أعطه aria-label أو aria-labelledby.",
  sankeyChartName: "مخطط سانكي",
  sankeyChartSummary: (nodes, links) => `مخطط سانكي: ${arNodes(nodes)} و${arFlows(links)}.`,
  sankeyChartHint:
    "استخدم السهمين الأعلى والأسفل للتنقل بين عقد العمود، والسهم في اتجاه التدفق لاتباع أكبر تدفق، والسهم المعاكس للرجوع، وHome وEnd للانتقال إلى الطرفين، وEscape للخروج.",
  sankeyChartNeedsName: "يحتاج مخطط سانكي إلى اسم: أعطه aria-label أو aria-labelledby.",
  sunburstChartName: (root) => `مخطط شمسي لبيانات ${root}`,
  sunburstChartSummary: (segments, rings, total) =>
    `مخطط شمسي: ${arSunburstSegments(segments)} في ${arSunburstRings(rings)}، والمجموع ${total}.`,
  sunburstChartHint:
    "استخدم السهمين الجانبيين للتنقل حول الحلقة، والأسفل والأعلى للانتقال إلى الأجزاء والعودة، وHome وEnd لطرفي الحلقة، وEnter للتكبير، وEscape للتصغير.",
  sunburstHintRoot: "انقر على قطعة للتكبير · مرّر المؤشر للفحص",
  sunburstHintZoomed: "انقر على المركز للتصغير",
  sunburstDrillPath: (chart) => `مسار التفصيل: ${chart}`,
  sunburstShowing: (name) => `يُعرض ${name}.`,
  sunburstShare: (percent) => `${percent} من المجموع`,
  sunburstLevel: (level) => `المستوى ${arCount.format(level)}`,
  sunburstParts: (parts) => `${arSunburstParts(parts)}، اضغط Enter للتكبير`,
  sunburstTableSegment: "القطعة",
  sunburstTableLevel: "المستوى",
  sunburstTableValue: "القيمة",
  sunburstTableShare: "الحصة من المجموع",
  sankeyTableSource: "من",
  sankeyTableTarget: "إلى",
  sankeyTableValue: "القيمة",
  sankeySessions: "الجلسات",
  sankeyFlow: "التدفق",
  sankeyNodeValue: (formatted, count) => arSessionsOf(formatted, count),
  sankeyLinkTitle: (source, target) => `${source} ← ${target}`,
  funnelChartSummary: (stages) => `مخطط قمعي: ${arStages(stages)}.`,
  funnelChartHint:
    "انتقل بين المراحل بمفاتيح الأسهم، وإلى الأولى والأخيرة بمفتاحي Home وEnd، واخرج بمفتاح Escape.",
  funnelChartNeedsName: "يحتاج المخطط القمعي إلى اسم: أعطه aria-label أو aria-labelledby.",
  funnelChartStage: "المرحلة",
  funnelChartValue: "القيمة",
  funnelChartShare: "النسبة",
  heatmapChartDate: (month, day, year) => `${arCount.format(day)} ${month} ${year}`,
  heatmapChartContributions: (formatted, count) => arContributionsOf(formatted, count),
  heatmapChartSummary: (days, total) => `مخطط الخريطة الحرارية: ${total} خلال ${arDays(days)}.`,
  heatmapChartHint:
    "استخدم مفاتيح الأسهم للتنقل من يوم إلى يوم، وHome وEnd للانتقال إلى اليوم الأول والأخير، وEscape للخروج.",
  heatmapChartNeedsName: "يحتاج مخطط الخريطة الحرارية إلى اسم: أعطه aria-label أو aria-labelledby.",
  heatmapChartLevel: (level, top) => `المستوى ${arCount.format(level)} من ${arCount.format(top)}`,
  heatmapChartAnnouncement: (weekday, date, contributions, level) =>
    `${weekday}، ${date}: ${contributions}، ${level}`,
  heatmapChartDateColumn: "التاريخ",
  heatmapChartCountColumn: "المساهمات",
  heatmapChartValueColumn: "القيمة",
  ganttChartNeedsName: "يحتاج مخطط جانت إلى اسم: أعطه aria-label أو aria-labelledby.",
  ganttToday: "اليوم",
  ganttTodayBack: (label) => `${label}، العودة إلى اليوم`,
  ganttTodayShow: (label, period) => `${label}، إظهار ${period}`,
  ganttTodayHide: (label, period) => `${label}، إخفاء ${period}`,
  ganttPreviousWeek: "الأسبوع السابق",
  ganttScaleLabel: "مقياس الزمن",
  table: arTable,
  trace: { opensInNewTab: "(يفتح في تبويب جديد)" },
  markdown: {
    opensInNewTab: "(يفتح في تبويب جديد)",
    table: "جدول",
    taskDone: "تمت",
    taskTodo: "لم تتم",
  },
  message: {
    you: "أنت",
    assistant: "المساعد",
    actions: "إجراءات الرسالة",
    copy: "نسخ",
    copied: "تم النسخ",
    goodResponse: "ردّ جيد",
    badResponse: "ردّ سيئ",
    versions: "النسخ",
    previousVersion: "النسخة السابقة",
    nextVersion: "النسخة التالية",
    versionOf: (position, total) => `النسخة ${position} من ${total}`,
    pending: "في انتظار الردّ",
    error: "حدث خطأ ما.",
    stopped: "تم الإيقاف.",
  },
  bubble: {
    edited: "مُعدَّلة",
    sending: "جارٍ الإرسال",
    sent: "أُرسلت",
    delivered: "وصلت",
    read: "قُرئت",
    failed: "فشل الإرسال",
    typing: "يكتب الآن",
    typingBy: (name) => `${name} يكتب الآن`,
    replyTo: (author) => `ردّ على ${author}`,
    reactionCount: (label, count) => `${label}، ${count}`,
  },
  messageScroller: { label: "المحادثة", jumpToLatest: "الانتقال إلى الأحدث" },
  promptInput: { label: "الرسالة", placeholder: "اكتب رسالة", send: "إرسال", stop: "إيقاف" },
  attachment: {
    list: "المرفقات",
    remove: (name) => `إزالة ${name}`,
    uploading: (name) => `جارٍ رفع ${name}`,
    failed: "فشل الرفع",
  },
  reasoning: {
    thinking: "يفكّر",
    thought: "فكّر",
    thoughtFor: (duration) => `فكّر لمدة ${duration}`,
    answerNow: "أجب الآن",
  },
  tool: {
    pending: "يجهّز",
    approval: "يريد تشغيل",
    running: "يشغّل",
    done: "شغّل",
    error: "فشل تشغيل",
    denied: "رُفض تشغيل",
    inputLabel: "المدخل",
    outputLabel: "المخرج",
    errorLabel: "الخطأ",
  },
  confirmation: {
    requested: "السماح بتشغيل",
    approved: "سُمح بتشغيل",
    denied: "رُفض تشغيل",
    question: "؟",
    allow: "سماح",
    alwaysAllow: "السماح دائمًا",
    deny: "رفض",
    alwaysAllowed: "مسموح دائمًا",
    answerAllowed: "سُمح",
    answerDenied: "رُفض",
    grants: "مسموح دائمًا",
    noGrants: "لا شيء مسموح دائمًا. كل استدعاء سيسأل.",
    revoke: "سحب",
    revokeAll: "سحب الكل",
    revoked: (name) => `سُحب الإذن: ${name}`,
    revokedAll: "سُحبت كل الأذونات",
  },
  plan: {
    title: "الخطة",
    progress: (done, total) => `${done} من ${total}`,
    todo: "للتنفيذ",
    completed: "المكتمل",
    pending: "لم تبدأ",
    running: "جارية",
    done: "تمت",
    error: "فشلت",
    run: "شغّل",
    moveUp: "انقل لأعلى",
    moveDown: "انقل لأسفل",
    remove: "أزل",
    moved: (place, total) => `نُقلت إلى الموضع ${place} من ${total}`,
    removed: "أُزيلت الخطوة",
  },
  terminal: {
    running: "يشغّل",
    done: "شغّل",
    error: "فشل",
    exit: (code) => `رمز الخروج ${code}`,
    noOutput: "لا مخرجات",
  },
  stackTrace: {
    frames: (count) => arFrames(count),
    showInternal: (count) => `إظهار ${arFrames(count, true)} من المكتبات`,
    hideInternal: (count) => `إخفاء ${arFrames(count, true)} من المكتبات`,
    copy: "نسخ المكدّس",
    copied: "نُسخ",
    copyFailed: "تعذّر النسخ",
    error: "خطأ",
    noFrames: "لم تُكتب إطارات",
  },
  context: {
    title: "نافذة السياق",
    label: (percent) => `نافذة السياق، مستخدم ${percent}`,
    of: (used, limit) => `${used} من ${limit} رمز`,
    usedShare: (percent) => `مستخدم ${percent}`,
    left: (remaining) => `بقي ${remaining}`,
    full: "امتلأت النافذة",
    input: "المدخلات",
    output: "المخرجات",
    reasoning: "التفكير",
    cachedInput: "مدخلات مخزّنة",
    cacheWrite: "كتابة التخزين المؤقت",
    cost: "التكلفة",
  },
  citation: {
    heading: (count) => arSources(count),
    more: (count) => `+${arCount.format(count)}`,
    opensInNewTab: "(يفتح في تبويب جديد)",
    quoted: "المقطع المقتبس",
  },
  suggestions: { label: "اقتراحات جاهزة" },
  modelPicker: {
    label: (name) => `النموذج: ${name}`,
    choose: "اختر نموذجًا",
    search: "ابحث في النماذج",
    effort: "الجهد",
    selected: "المحدّد",
    efforts: { minimal: "أدنى", low: "منخفض", medium: "متوسط", high: "مرتفع", max: "أقصى" },
  },
  question: {
    asking: "سؤال",
    submit: "إرسال الإجابة",
    skip: "تخطّي",
    other: "غير ذلك",
    otherLabel: "إجابتك",
    otherPlaceholder: "اكتب إجابتك",
    answered: "تمت الإجابة",
    skipped: "تم التخطي",
    answer: "الإجابة",
    join: "، ",
    risk: { low: "خطر منخفض", medium: "خطر متوسط", high: "خطر مرتفع" },
    recommended: "موصى به",
    undo: "تراجع",
    chose: (label) => `اخترت ${label}`,
    undone: "جرى التراجع عن الإجابة",
  },
  voice: {
    states: { idle: "في الانتظار", listening: "يستمع", speaking: "يتحدث", processing: "يفكّر" },
  },
  voiceNote: {
    record: "تسجيل رسالة صوتية",
    recording: "جارٍ التسجيل",
    discard: "تجاهل التسجيل",
    send: "إرسال الرسالة الصوتية",
  },
  agentStatus: {
    phases: {
      idle: "في الانتظار",
      thinking: "يفكّر",
      working: "يعمل",
      waiting: "ينتظرك",
      paused: "متوقف مؤقتًا",
      done: "اكتمل",
      error: "تعذّر",
    },
    turn: { agent: "دور الوكيل", you: "دورك" },
    stop: "إيقاف",
    resume: "استئناف",
    nearBudget: "قريب من الميزانية",
    overBudget: "تجاوز الميزانية",
    tookSeconds: (seconds) => `استغرق ${seconds} ثانية`,
  },
  activity: {
    label: "النشاط",
    verbs: {
      read: "قرأ",
      write: "كتب",
      command: "شغّل",
      search: "بحث عن",
      network: "جلب",
      other: "استعمل",
    },
    kinds: {
      read: "القراءات",
      write: "الكتابات",
      command: "الأوامر",
      search: "عمليات البحث",
      network: "الطلبات",
      other: "أخرى",
    },
    status: { running: "جارٍ", error: "تعذّر", denied: "رُفض", undone: "جرى التراجع" },
    total: (count) => `الإجراءات: ${count}`,
    failed: (count) => `المتعذّرة: ${count}`,
    undone: (count) => `المتراجع عنها: ${count}`,
    problemsOnly: "المشكلات فقط",
    undo: "تراجع",
    empty: "لم يحدث شيء بعد.",
    noMatch: "لا إجراء يطابق المرشحات.",
  },
  diffReview: {
    label: "مراجعة التغييرات",
    keep: "أبقِ",
    reject: "ارفض",
    kept: "مُبقى",
    rejected: "مرفوض",
    undecided: "لم يُحسم",
    keepAll: "أبقِ الكل",
    rejectAll: "ارفض الكل",
    keepFile: "أبقِ هذا الملف",
    changes: (count) => `التغييرات: ${count}`,
    keptCount: (count) => `المُبقاة: ${count}`,
    rejectedCount: (count) => `المرفوضة: ${count}`,
    apply: (kept, total) => `طبّق ${kept} من ${total}`,
    hunk: (place, total, path) => `التغيير ${place} من ${total} في ${path}`,
    added: "مضاف",
    removed: "محذوف",
    hint: "على أي تغيير، اضغط Y لإبقائه وN لرفضه وJ أو K للانتقال إلى التالي أو السابق.",
    empty: "لا تغييرات للمراجعة.",
  },

  ganttWeek: "أسبوع",
  ganttMonth: "شهر",
  ganttRange: (from, to) => `من ${from} إلى ${to}`,
  ganttFrom: (date) => `من ${date}`,
  ganttDay: (day, month) => `${day} ${month}`,
  ganttWeekday: (weekday, date) => `${weekday}، ${date}`,
  ganttWeekdayDay: (weekday, day) => `${weekday} ${day}`,
  ganttActive: "نشط",
  ganttOpenEnded: "بلا نهاية",
  ganttPercent: (percent) => `${arCount.format(percent)}%`,
  ganttRemoveDependency: "إزالة الاعتمادية",
  ganttDragDependency: "اسحب لإضافة اعتمادية",
  ganttTaskColumn: "المهمة",
  ganttStatusColumn: "الحالة",
  ganttStartColumn: "البداية",
  ganttEndColumn: "النهاية",
  ganttProgressColumn: "التقدم",
  ganttDependsColumn: "يعتمد على",
  ganttSummary: (tasks, from, to) => `${arTasks(tasks)}، من ${from} إلى ${to}.`,
  ganttKeyboardHint:
    "استخدم سهمي الأعلى والأسفل للتنقل بين المهام، وسهمي اليمين واليسار بين أشرطة المهمة، وHome وEnd للانتقال إلى المهمة الأولى والأخيرة، وEnter لتحديد شريط، وEscape للخروج.",
  ganttAnnouncement: (name, kind, start, end, percent, selected) =>
    [
      name,
      kind,
      end === null ? `من ${start}، بلا نهاية` : `من ${start} إلى ${end}`,
      percent === null ? null : `أُنجز ${arCount.format(percent)}%`,
      selected ? "محدد" : null,
    ]
      .filter(Boolean)
      .join("، "),
  ganttSelected: (name) => `تم تحديد ${name}`,
  ganttTableWindow: (from, to, total) =>
    `مهام الصفوف من ${arCount.format(from)} إلى ${arCount.format(to)} من أصل ${arCount.format(total)}`,
  choroplethChartRoleDescription: "خريطة",
  choroplethChartSummary: (count, formatted) => `مخطط خريطة، عدد المناطق: ${formatted}.`,
  choroplethChartHint:
    "استخدم مفاتيح الأسهم للتنقل بين المناطق، وHome وEnd للأولى والأخيرة بحسب الاسم، وEscape للخروج.",
  choroplethChartZoomHint: "مفتاحا الزائد والناقص للتكبير والتصغير، ومفتاح 0 لإعادة الخريطة.",
  choroplethChartFocusHint: "مفتاح Enter للتقريب من المنطقة، وEscape للعودة.",
  choroplethChartNeedsName: "يحتاج مخطط الخريطة إلى اسم: أعطه aria-label أو aria-labelledby.",
  choroplethChartValue: "القيمة",
  choroplethChartLocation: "الموقع",
  choroplethChartRegionColumn: "المنطقة",
  choroplethChartFeature: (number) => `المنطقة ${number}`,
  choroplethChartMarkerColumn: "الأماكن المحددة على الخريطة",
  choroplethChartZoomIn: "تكبير",
  choroplethChartZoomOut: "تصغير",
  choroplethChartZoomReset: "إعادة التكبير",
  choroplethChartZoomControls: "تكبير الخريطة",
  choroplethChartZoomLevel: (percent) => `التكبير ${percent}`,
  choroplethChartFocused: (name) => `تم التقريب من ${name}`,
  choroplethChartOverview: "تظهر الخريطة كاملة",
  choroplethChartRegionNames: { CN: "الصين", PS: "فلسطين" },
  dateBefore: (date) => `اختر تاريخًا في ${date} أو بعده.`,
  dateAfter: (date) => `اختر تاريخًا في ${date} أو قبله.`,
  timeBefore: (time) => `اختر وقتًا في ${time} أو بعده.`,
  timeAfter: (time) => `اختر وقتًا في ${time} أو قبله.`,
  datePresets: "اختصارات",
  presetToday: "اليوم",
  presetTomorrow: "غدًا",
  presetYesterday: "أمس",
  presetNextWeek: "بعد أسبوع",
  presetLast7Days: "آخر 7 أيام",
  presetLast30Days: "آخر 30 يومًا",
  presetThisMonth: "هذا الشهر",
  presetLastMonth: "الشهر الماضي",
  selectPlaceholder: "اختر خيارًا",
  noResults: "لا توجد نتائج",
  resultsCount: "{n} نتائج",
  expandingSearchRecent: "الأخيرة",
  expandingSearchResults: "نتائج البحث",
  expandingSearchEmptyHint: "جرّب كلمة أقصر أو راجع الإملاء.",
  expandingSearchError: "تعذّر البحث. حاول مرة أخرى.",
  selectAll: "تحديد الكل",
  clearSelection: "مسح الاختيار",
  selectedMore: "{n} أخرى",
  createOption: "إنشاء «{query}»",
  removeChip: "إزالة {label}",
  showOptions: "إظهار الخيارات",
  selectRemoved: "أُزيل {label}",
  morphSelectChosen: "تم اختيار {label}",
  emailSuggestions: "اقتراحات البريد الإلكتروني",
  inputSuggestions: "اقتراحات",
  tagInputLabel: "الوسوم",
  tagAdded: "أُضيف الوسم {label}",
  tagsAdded: "أُضيفت {n} وسوم",
  tagRemoved: "حُذف الوسم {label}",
  tagsCleared: "حُذفت كل الوسوم",
  tagDuplicate: "الوسم {label} مضاف من قبل",
  tagInvalid: "الوسم {label} غير صالح",
  tagNotListed: "الوسم {label} ليس في القائمة",
  tagLimitReached: "بلغت الحد الأقصى وهو {max} وسوم",
  tagsHiddenMore: "إظهار {n} وسوم أخرى",
  tagCreate: "إضافة «{label}»",
  tagInputPlaceholder: "أضف وسمًا",
  tagInputHint: "اضغط Enter لإضافة وسم. اضغط Backspace لتحديد آخر وسم، ثم مرة أخرى لحذفه.",
  tooltipPlainText:
    "يحوي محتوى التلميح نصًا فقط. لا يمكن الوصول بلوحة المفاتيح إلى رابط أو زر داخله: استخدم النافذة المنبثقة.",
  controlNeedsLabel: "يحتاج حقل الإدخال أو منطقة النص إلى تسمية ظاهرة أو aria-label.",
  fieldOptional: "(اختياري)",
  fileDropzone: {
    title: "اسحب الملفات إلى هنا، أو انقر للاختيار",
    titleOne: "اسحب ملفًا إلى هنا، أو انقر لاختياره",
    titleActive: "أفلت للإضافة",
    titleReject: "لا يمكن إضافة هذه الملفات",
    chooseFiles: "اختر الملفات",
    chooseFile: "اختر ملفًا",
    replaceFile: "استبدال الملف",
    addMore: "إضافة ملفات أخرى",
    noFile: "لم يُختر ملف",
    dropAnywhere: "أفلت الملفات في أي مكان لإضافتها",
    join: (items) => arList(items),
    accepted: (types) => `المقبول: ${types}`,
    maxSize: (size) => `حتى ${size} للملف`,
    minSize: (size) => `لا يقل عن ${size} للملف`,
    maxFiles: (max) => `حتى ${arFiles(max)}`,
    maxTotal: (size) => `${size} في المجموع`,
    kinds: { image: "صور", video: "فيديو", audio: "صوت", text: "نصوص" },
    units: { b: "بايت", kb: "كيلوبايت", mb: "ميغابايت", gb: "غيغابايت", tb: "تيرابايت" },
    reasons: {
      type: "نوع الملف غير مسموح",
      tooLarge: (max) => `أكبر من ${max}`,
      tooSmall: (min) => `أصغر من ${min}`,
      tooMany: (max) => {
        const category = arCount.category(max);
        if (category === "one") return "يُسمح بملف واحد فقط";
        if (category === "two") return "يُسمح بملفين فقط";
        if (category === "few") return `يُسمح بـ ${arCount.format(max)} ملفات فقط`;
        return `يُسمح بـ ${arCount.format(max)} ملفًا فقط`;
      },
      duplicate: "أُضيف من قبل",
      total: (max) => `سيتجاوز المجموع ${max}`,
    },
    listLabel: "الملفات المختارة",
    rejectedLabel: "ملفات لم تُضَف",
    dismiss: "إخفاء",
    remove: (name) => `إزالة ${name}`,
    cancelUpload: (name) => `إلغاء رفع ${name}`,
    retry: "إعادة المحاولة",
    retryFile: (name) => `إعادة المحاولة لرفع ${name}`,
    progressLabel: (name) => `جارٍ رفع ${name}`,
    status: {
      pending: "بانتظار الرفع",
      uploading: "جارٍ الرفع",
      done: "تم الرفع",
      failed: "فشل الرفع",
    },
    failedWith: (reason) => `فشل الرفع: ${reason}`,
    uploadFailed: "تعذّر الرفع",
    announce: {
      added: (count, names) => `أُضيف ${arFiles(count)}: ${names}.`,
      rejected: (count) => `لم يُضَف ${arFiles(count)}.`,
      removed: (name) => `أُزيل ${name}.`,
      uploaded: (name) => `تم رفع ${name}.`,
      failed: (name, reason) => `فشل رفع ${name}: ${reason}.`,
      allUploaded: (count) => (count === 1 ? "تم رفع الملف." : `تم رفع ${arFiles(count)}.`),
      someFailed: (done, failed) => `تم رفع ${arFiles(done)} وفشل رفع ${arFiles(failed)}.`,
      more: (count) => `و${arCount.format(count)} أخرى`,
    },
  },
  fieldErrors: {
    valueMissing: {
      text: "هذا الحقل مطلوب",
      checkbox: "حدّد هذا الخيار للمتابعة",
      radioGroup: "اختر أحد الخيارات",
      checkboxGroup: "اختر خيارًا واحدًا على الأقل",
      select: "اختر من القائمة",
      file: "اختر ملفًا",
    },
    typeMismatch: {
      email: "أدخل بريدًا إلكترونيًا صحيحًا",
      url: "أدخل رابطًا صحيحًا",
      other: "القيمة المدخلة غير صحيحة",
    },
    patternMismatch: (title) => (title ? `اتبع الصيغة المطلوبة: ${title}` : "اتبع الصيغة المطلوبة"),
    // one and two have a word of their own; three to ten take the plural of the noun, and from
    // eleven on the noun is singular again, after the number.
    tooShort: (n) => {
      const category = arCount.category(n);
      if (category === "one") return "أدخل حرفًا واحدًا على الأقل";
      if (category === "two") return "أدخل حرفين على الأقل";
      if (category === "few") return `أدخل ${arCount.format(n)} أحرف على الأقل`;
      return `أدخل ${arCount.format(n)} حرفًا على الأقل`;
    },
    tooLong: (n) => {
      const category = arCount.category(n);
      if (category === "one") return "يجب ألا يزيد عن حرف واحد";
      if (category === "two") return "يجب ألا يزيد عن حرفين";
      if (category === "few") return `يجب ألا يزيد عن ${arCount.format(n)} أحرف`;
      return `يجب ألا يزيد عن ${arCount.format(n)} حرفًا`;
    },
    rangeUnderflow: (min) => `يجب ألا تقل القيمة عن ${min}`,
    rangeOverflow: (max) => `يجب ألا تزيد القيمة عن ${max}`,
    stepMismatch: (low, high) => `أدخل قيمة صالحة، أقرب قيمتين ${low} و${high}`,
    stepMismatchFallback: "أدخل قيمة صالحة",
    badInput: { number: "أدخل رقمًا صحيحًا", other: "أدخل قيمة صالحة" },
  },
};

export type Locale = "ar" | "en";

export function resolveLocale(lang?: string | null): Locale {
  return lang?.trim().toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function resolveMessages(lang?: string | null): Messages {
  return resolveLocale(lang) === "ar" ? ar : en;
}

type DeepPartial<T> = T extends string | ((...args: never[]) => unknown)
  ? T
  : { [Key in keyof T]?: DeepPartial<T[Key]> };

/** A table with some entries replaced: a team's own wording, for one language. */
export type PartialMessages = DeepPartial<Messages>;

const isTable = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** `base` with `changes` laid over it, entry by entry. Neither argument is changed. */
export function mergeMessages(base: Messages, changes?: PartialMessages): Messages {
  return changes ? (merge(base, changes) as Messages) : base;
}

function merge(base: Record<string, unknown>, changes: Record<string, unknown>) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined) continue;
    const current = base[key];
    merged[key] = isTable(value) && isTable(current) ? merge(current, value) : value;
  }
  return merged;
}

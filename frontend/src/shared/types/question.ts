export type QuestionType =
  | "short_text"
  | "long_text"
  | "multiple_choice"
  | "dropdown"
  | "email"
  | "number"
  | "yes_no"
  | "rating"
  | "opinion_scale"
  | "nps"
  | "statement"
  | "date"
  | "phone"
  | "website"
  | "legal"
  | "file_upload";

export interface Choice {
  id: string;
  label: string;
}

interface BaseQuestion<T extends QuestionType, S> {
  id: string;
  type: T;
  title: string;
  description?: string | null;
  required: boolean;
  position: number;
  settings: S & { mediaUrl?: string };
}

export type ShortTextSettings = {
  placeholder?: string;
  maxLength?: number;
  regexPattern?: string;
  regexMessage?: string;
};

export type LongTextSettings = {
  placeholder?: string;
  maxLength?: number;
  regexPattern?: string;
  regexMessage?: string;
};

export type MultipleChoiceSettings = {
  choices: Choice[];
  allowMultiple: boolean;
};

export type DropdownSettings = {
  choices: Choice[];
  placeholder?: string;
};

export type EmailSettings = {
  placeholder?: string;
};

export type NumberSettings = {
  min?: number | null;
  max?: number | null;
  integerOnly?: boolean;
  placeholder?: string;
};

export type YesNoSettings = Record<string, never>;

export type RatingSettings = {
  steps: number;
  shape: "star" | "number";
};

export type OpinionScaleSettings = {
  steps: number;
  startAtZero?: boolean;
  leftLabel?: string;
  centerLabel?: string;
  rightLabel?: string;
};

export type NpsSettings = {
  leftLabel?: string;
  rightLabel?: string;
};

export type StatementSettings = {
  buttonText?: string;
};

export type DateSettings = {
  placeholder?: string;
};

export type PhoneSettings = {
  placeholder?: string;
};

export type WebsiteSettings = {
  placeholder?: string;
};

export type LegalSettings = {
  acceptLabel?: string;
  declineLabel?: string;
};

export type FileUploadSettings = {
  accept?: string;
  maxSizeMb?: number;
  analyzeWithAi?: boolean;
};

export interface FileUploadAnswer {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl?: string;
  extractedText?: string;
}

export type Question =
  | BaseQuestion<"short_text", ShortTextSettings>
  | BaseQuestion<"long_text", LongTextSettings>
  | BaseQuestion<"multiple_choice", MultipleChoiceSettings>
  | BaseQuestion<"dropdown", DropdownSettings>
  | BaseQuestion<"email", EmailSettings>
  | BaseQuestion<"number", NumberSettings>
  | BaseQuestion<"yes_no", YesNoSettings>
  | BaseQuestion<"rating", RatingSettings>
  | BaseQuestion<"opinion_scale", OpinionScaleSettings>
  | BaseQuestion<"nps", NpsSettings>
  | BaseQuestion<"statement", StatementSettings>
  | BaseQuestion<"date", DateSettings>
  | BaseQuestion<"phone", PhoneSettings>
  | BaseQuestion<"website", WebsiteSettings>
  | BaseQuestion<"legal", LegalSettings>
  | BaseQuestion<"file_upload", FileUploadSettings>;

export type AnswerValue = string | number | boolean | string[] | FileUploadAnswer | null;
export type Answers = Record<string, AnswerValue>;

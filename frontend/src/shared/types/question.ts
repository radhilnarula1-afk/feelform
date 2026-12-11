export type QuestionType =
  | "short_text"
  | "long_text"
  | "multiple_choice"
  | "dropdown"
  | "email"
  | "number"
  | "yes_no"
  | "rating";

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
  settings: S;
}

export type ShortTextSettings = {
  placeholder?: string;
  maxLength?: number;
};

export type LongTextSettings = {
  placeholder?: string;
  maxLength?: number;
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

export type Question =
  | BaseQuestion<"short_text", ShortTextSettings>
  | BaseQuestion<"long_text", LongTextSettings>
  | BaseQuestion<"multiple_choice", MultipleChoiceSettings>
  | BaseQuestion<"dropdown", DropdownSettings>
  | BaseQuestion<"email", EmailSettings>
  | BaseQuestion<"number", NumberSettings>
  | BaseQuestion<"yes_no", YesNoSettings>
  | BaseQuestion<"rating", RatingSettings>;

export type AnswerValue = string | number | boolean | string[] | null;
export type Answers = Record<string, AnswerValue>;

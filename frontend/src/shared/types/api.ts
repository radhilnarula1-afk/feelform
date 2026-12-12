import type { AnswerValue, Question, QuestionType } from "./question";

export interface FormTheme {
  presetId?: string;
  backgroundColor?: string;
  textColor?: string;
  mutedColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  fontFamily?: "sans" | "serif" | "mono";
  cornerRadius?: "sharp" | "rounded" | "pill";
}

export type LogicOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "gt"
  | "lt"
  | "is_answered";

export interface LogicRule {
  id: string;
  sourceQuestionId: string;
  operator: LogicOperator;
  value: string;
  target: string; // questionId or "__thank_you__"
}

export interface WebhookConfig {
  id: string;
  url: string;
  enabled: boolean;
}

export interface FormSettings {
  welcome?: {
    enabled: boolean;
    title: string;
    description: string;
  };
  thankYou?: {
    title: string;
    description: string;
    redirectUrl?: string;
    buttonText?: string;
  };
  display?: {
    showProgressBar?: boolean;
    showQuestionNumber?: boolean;
    showLetters?: boolean;
    showNavigationArrows?: boolean;
    showRequiredAsterisk?: boolean;
  };
  access?: {
    isOpen?: boolean;
    closeAt?: string;
    responseLimit?: number | null;
    closedMessage?: string;
  };
  hiddenFields?: string[];
  logic?: LogicRule[];
  webhooks?: WebhookConfig[];
  analytics?: {
    views?: number;
    starts?: number;
  };
}

export interface FormSummary {
  id: string;
  title: string;
  slug: string | null;
  status: "draft" | "published";
  question_count: number;
  response_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface FormDetail {
  id: string;
  title: string;
  slug: string | null;
  status: "draft" | "published";
  theme: FormTheme;
  settings: FormSettings;
  questions: Question[];
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface PublishResult {
  status: "published";
  slug: string;
  public_url: string;
}

export interface PublicForm {
  slug: string;
  title: string;
  theme: FormTheme;
  settings: FormSettings;
  questions: Question[];
}

export interface ResponseListItem {
  id: string;
  status: string;
  started_at: string;
  submitted_at: string | null;
  answer_count: number;
  preview: Record<string, string>;
}

export interface ResponsesPage {
  items: ResponseListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface ResponseAnswerDetail {
  question_id: string;
  question_title: string;
  question_type: QuestionType;
  deleted: boolean;
  value: AnswerValue;
  display_value: string;
}

export interface ResponseDetail {
  id: string;
  form_id: string;
  status: string;
  started_at: string;
  submitted_at: string | null;
  answers: ResponseAnswerDetail[];
}

export interface ChoiceCount {
  choice_id: string;
  label: string;
  count: number;
  percent: number;
}

export interface QuestionStats {
  question_id: string;
  title: string;
  type: QuestionType;
  deleted: boolean;
  answered: number;
  counts?: ChoiceCount[];
  average?: number | null;
  nps_score?: number | null;
  distribution?: Record<string, number>;
  yes?: number;
  no?: number;
  min?: number | null;
  max?: number | null;
  samples?: string[];
}

export interface FormStats {
  total_responses: number;
  completed: number;
  completion_rate: number;
  views?: number;
  starts?: number;
  avg_completion_seconds?: number | null;
  questions: QuestionStats[];
}

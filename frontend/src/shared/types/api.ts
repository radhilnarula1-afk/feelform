import type { AnswerValue, Question, QuestionType } from "./question";

export interface FormSettings {
  welcome?: {
    enabled: boolean;
    title: string;
    description: string;
  };
  thankYou?: {
    title: string;
    description: string;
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
  theme: Record<string, unknown>;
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
  theme: Record<string, unknown>;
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
  questions: QuestionStats[];
}

import type { ComponentType } from "react";
import {
  AlignLeft,
  CheckSquare,
  ChevronDownSquare,
  Hash,
  Mail,
  Star,
  ToggleLeft,
  Type,
  type LucideIcon,
} from "lucide-react";
import type { Question, QuestionType } from "@/shared/types/question";
import {
  DropdownInput,
  EmailInput,
  LongTextInput,
  MultipleChoiceInput,
  NumberInput,
  RatingInput,
  ShortTextInput,
  YesNoInput,
  type RespondentInputProps,
} from "./RespondentInputs";
import {
  DropdownBuilderSettings,
  EmptyBuilderSettings,
  MultipleChoiceBuilderSettings,
  NumberBuilderSettings,
  PlaceholderSettings,
  RatingBuilderSettings,
  type BuilderSettingsProps,
} from "./BuilderSettings";

export interface QuestionDefinition<Q extends Question = Question> {
  type: Q["type"];
  label: string;
  icon: LucideIcon;
  defaultTitle: string;
  defaultSettings: Q["settings"];
  BuilderSettings: ComponentType<BuilderSettingsProps<Q>>;
  Respondent: ComponentType<RespondentInputProps<Q>>;
}

export const questionRegistry: {
  [T in QuestionType]: QuestionDefinition<Extract<Question, { type: T }>>;
} = {
  short_text: {
    type: "short_text",
    label: "Short text",
    icon: Type,
    defaultTitle: "What is your answer?",
    defaultSettings: { placeholder: "Type your answer here..." },
    BuilderSettings: PlaceholderSettings,
    Respondent: ShortTextInput,
  },
  long_text: {
    type: "long_text",
    label: "Long text",
    icon: AlignLeft,
    defaultTitle: "Tell us more...",
    defaultSettings: { placeholder: "Type your answer here..." },
    BuilderSettings: PlaceholderSettings,
    Respondent: LongTextInput,
  },
  multiple_choice: {
    type: "multiple_choice",
    label: "Multiple choice",
    icon: CheckSquare,
    defaultTitle: "Choose an option",
    defaultSettings: {
      choices: [
        { id: "c1", label: "Option A" },
        { id: "c2", label: "Option B" },
      ],
      allowMultiple: false,
    },
    BuilderSettings: MultipleChoiceBuilderSettings,
    Respondent: MultipleChoiceInput,
  },
  dropdown: {
    type: "dropdown",
    label: "Dropdown",
    icon: ChevronDownSquare,
    defaultTitle: "Select from the list",
    defaultSettings: {
      choices: [
        { id: "c1", label: "First option" },
        { id: "c2", label: "Second option" },
      ],
      placeholder: "Select an option",
    },
    BuilderSettings: DropdownBuilderSettings,
    Respondent: DropdownInput,
  },
  email: {
    type: "email",
    label: "Email",
    icon: Mail,
    defaultTitle: "What's your email address?",
    defaultSettings: { placeholder: "name@example.com" },
    BuilderSettings: PlaceholderSettings,
    Respondent: EmailInput,
  },
  number: {
    type: "number",
    label: "Number",
    icon: Hash,
    defaultTitle: "Enter a number",
    defaultSettings: { min: null, max: null, integerOnly: false, placeholder: "0" },
    BuilderSettings: NumberBuilderSettings,
    Respondent: NumberInput,
  },
  yes_no: {
    type: "yes_no",
    label: "Yes / No",
    icon: ToggleLeft,
    defaultTitle: "Do you agree?",
    defaultSettings: {},
    BuilderSettings: EmptyBuilderSettings,
    Respondent: YesNoInput,
  },
  rating: {
    type: "rating",
    label: "Rating",
    icon: Star,
    defaultTitle: "How would you rate this?",
    defaultSettings: { steps: 5, shape: "star" },
    BuilderSettings: RatingBuilderSettings,
    Respondent: RatingInput,
  },
};

export const QUESTION_TYPES = Object.values(questionRegistry);

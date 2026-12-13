import type { ComponentType } from "react";
import {
  AlignLeft,
  Calendar,
  CheckSquare,
  ChevronDownSquare,
  Gauge,
  Globe,
  Hash,
  Mail,
  MessageSquareQuote,
  Phone,
  Scale,
  SlidersHorizontal,
  Star,
  ToggleLeft,
  Type,
  Upload,
  type LucideIcon,
} from "lucide-react";
import type { Question, QuestionType } from "@/shared/types/question";
import {
  DateInput,
  DropdownInput,
  EmailInput,
  FileUploadInput,
  LegalInput,
  LongTextInput,
  MultipleChoiceInput,
  NpsInput,
  NumberInput,
  OpinionScaleInput,
  PhoneInput,
  RatingInput,
  ShortTextInput,
  StatementInput,
  WebsiteInput,
  YesNoInput,
  type RespondentInputProps,
} from "./RespondentInputs";
import {
  DropdownBuilderSettings,
  EmptyBuilderSettings,
  FileUploadBuilderSettings,
  LegalBuilderSettings,
  MultipleChoiceBuilderSettings,
  NpsBuilderSettings,
  NumberBuilderSettings,
  OpinionScaleBuilderSettings,
  PlaceholderSettings,
  RatingBuilderSettings,
  StatementBuilderSettings,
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
  opinion_scale: {
    type: "opinion_scale",
    label: "Opinion scale",
    icon: SlidersHorizontal,
    defaultTitle: "How strongly do you agree?",
    defaultSettings: {
      steps: 10,
      startAtZero: false,
      leftLabel: "Not likely",
      centerLabel: "",
      rightLabel: "Very likely",
    },
    BuilderSettings: OpinionScaleBuilderSettings,
    Respondent: OpinionScaleInput,
  },
  nps: {
    type: "nps",
    label: "Net Promoter Score®",
    icon: Gauge,
    defaultTitle: "How likely are you to recommend us to a friend?",
    defaultSettings: {
      leftLabel: "Not at all likely",
      rightLabel: "Extremely likely",
    },
    BuilderSettings: NpsBuilderSettings,
    Respondent: NpsInput,
  },
  statement: {
    type: "statement",
    label: "Statement",
    icon: MessageSquareQuote,
    defaultTitle: "Just a quick heads up before we continue.",
    defaultSettings: { buttonText: "Continue" },
    BuilderSettings: StatementBuilderSettings,
    Respondent: StatementInput,
  },
  date: {
    type: "date",
    label: "Date",
    icon: Calendar,
    defaultTitle: "Select a date",
    defaultSettings: { placeholder: "YYYY-MM-DD" },
    BuilderSettings: PlaceholderSettings,
    Respondent: DateInput,
  },
  phone: {
    type: "phone",
    label: "Phone number",
    icon: Phone,
    defaultTitle: "What is your phone number?",
    defaultSettings: { placeholder: "+1 (555) 000-0000" },
    BuilderSettings: PlaceholderSettings,
    Respondent: PhoneInput,
  },
  website: {
    type: "website",
    label: "Website",
    icon: Globe,
    defaultTitle: "What is your website URL?",
    defaultSettings: { placeholder: "https://example.com" },
    BuilderSettings: PlaceholderSettings,
    Respondent: WebsiteInput,
  },
  legal: {
    type: "legal",
    label: "Legal / Consent",
    icon: Scale,
    defaultTitle: "Do you accept our terms and privacy policy?",
    defaultSettings: { acceptLabel: "I accept", declineLabel: "I don't accept" },
    BuilderSettings: LegalBuilderSettings,
    Respondent: LegalInput,
  },
  file_upload: {
    type: "file_upload",
    label: "File Upload",
    icon: Upload,
    defaultTitle: "Please upload your file or document",
    defaultSettings: {
      accept: ".pdf,.txt,.csv,.png,.jpg,.jpeg",
      maxSizeMb: 4,
      analyzeWithAi: true,
    },
    BuilderSettings: FileUploadBuilderSettings,
    Respondent: FileUploadInput,
  },
};

export const QUESTION_TYPES = Object.values(questionRegistry);

"use client";

import { useState } from "react";
import {
  AlignLeft,
  BarChart3,
  Calendar,
  CheckSquare,
  ChevronDownCircle,
  Clock,
  Contact,
  CreditCard,
  ExternalLink,
  Filter,
  Gauge,
  Gem,
  Globe,
  Hash,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  ListOrdered,
  Loader2,
  Mail,
  MapPin,
  MessageSquareText,
  Mic,
  MicOff,
  Minus,
  Monitor,
  PenTool,
  Phone,
  Quote,
  Scale,
  Search,
  Sparkles,
  Star,
  Table2,
  ToggleLeft,
  Upload,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/shared/lib/api";
import { useVoiceInput } from "@/shared/lib/useVoiceInput";
import type { FormDetail } from "@/shared/types/api";
import type { QuestionType } from "@/shared/types/question";

interface AddElementsModalProps {
  form: FormDetail;
  importText: string;
  importing: boolean;
  onImportTextChange: (val: string) => void;
  onBulkImport: () => void;
  onAddQuestion: (type: QuestionType) => void;
  onOpenWelcome: () => void;
  onOpenEnding: () => void;
  onBrowseApps: () => void;
  onFormUpdated: (form: FormDetail) => void;
  onClose: () => void;
}

interface ElementOption {
  id: string;
  label: string;
  type?: QuestionType;
  action?: "welcome" | "ending";
  pro?: boolean;
  comingSoon?: boolean;
  badgeBg: string;
  badgeText: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CONTACT_INFO: ElementOption[] = [
  { id: "contact_info", label: "Contact Info", comingSoon: true, badgeBg: "bg-[#fce7f3]", badgeText: "text-[#be185d]", icon: Contact },
  { id: "email", label: "Email", type: "email", badgeBg: "bg-[#fce7f3]", badgeText: "text-[#be185d]", icon: Mail },
  { id: "phone", label: "Phone Number", type: "phone", badgeBg: "bg-[#fce7f3]", badgeText: "text-[#be185d]", icon: Phone },
  { id: "address", label: "Address", comingSoon: true, badgeBg: "bg-[#fce7f3]", badgeText: "text-[#be185d]", icon: MapPin },
  { id: "website", label: "Website", type: "website", badgeBg: "bg-[#fce7f3]", badgeText: "text-[#be185d]", icon: Globe },
];

const CHOICE: ElementOption[] = [
  { id: "multiple_choice", label: "Multiple Choice", type: "multiple_choice", badgeBg: "bg-[#ede9fe]", badgeText: "text-[#6d28d9]", icon: ListOrdered },
  { id: "dropdown", label: "Dropdown", type: "dropdown", badgeBg: "bg-[#ede9fe]", badgeText: "text-[#6d28d9]", icon: ChevronDownCircle },
  { id: "picture_choice", label: "Picture Choice", comingSoon: true, badgeBg: "bg-[#ede9fe]", badgeText: "text-[#6d28d9]", icon: ImageIcon },
  { id: "yes_no", label: "Yes/No", type: "yes_no", badgeBg: "bg-[#ede9fe]", badgeText: "text-[#6d28d9]", icon: ToggleLeft },
  { id: "legal", label: "Legal", type: "legal", badgeBg: "bg-[#ede9fe]", badgeText: "text-[#6d28d9]", icon: Scale },
  { id: "checkbox", label: "Checkbox", comingSoon: true, badgeBg: "bg-[#ede9fe]", badgeText: "text-[#6d28d9]", icon: CheckSquare },
];

const RATING_RANKING: ElementOption[] = [
  { id: "nps", label: "Net Promoter Score®", type: "nps", badgeBg: "bg-[#dcfce7]", badgeText: "text-[#15803d]", icon: Gauge },
  { id: "opinion_scale", label: "Opinion Scale", type: "opinion_scale", badgeBg: "bg-[#dcfce7]", badgeText: "text-[#15803d]", icon: BarChart3 },
  { id: "rating", label: "Rating", type: "rating", badgeBg: "bg-[#dcfce7]", badgeText: "text-[#15803d]", icon: Star },
  { id: "ranking", label: "Ranking", comingSoon: true, badgeBg: "bg-[#dcfce7]", badgeText: "text-[#15803d]", icon: ListOrdered },
  { id: "matrix", label: "Matrix", comingSoon: true, badgeBg: "bg-[#dcfce7]", badgeText: "text-[#15803d]", icon: Table2 },
];

const TEXT_VIDEO: ElementOption[] = [
  { id: "long_text", label: "Long Text", type: "long_text", badgeBg: "bg-[#dbeafe]", badgeText: "text-[#1d4ed8]", icon: AlignLeft },
  { id: "short_text", label: "Short Text", type: "short_text", badgeBg: "bg-[#dbeafe]", badgeText: "text-[#1d4ed8]", icon: Minus },
  { id: "video_audio", label: "Video and Audio", pro: true, comingSoon: true, badgeBg: "bg-[#dbeafe]", badgeText: "text-[#1d4ed8]", icon: Video },
  { id: "clarify_ai", label: "Clarify with AI", pro: true, comingSoon: true, badgeBg: "bg-[#dbeafe]", badgeText: "text-[#1d4ed8]", icon: Sparkles },
  { id: "faq_ai", label: "FAQ with AI", pro: true, comingSoon: true, badgeBg: "bg-[#dbeafe]", badgeText: "text-[#1d4ed8]", icon: MessageSquareText },
];

const OTHER_LEFT: ElementOption[] = [
  { id: "number", label: "Number", type: "number", badgeBg: "bg-[#fef3c7]", badgeText: "text-[#b45309]", icon: Hash },
  { id: "date", label: "Date", type: "date", badgeBg: "bg-[#fef3c7]", badgeText: "text-[#b45309]", icon: Calendar },
  { id: "signature", label: "Signature", pro: true, comingSoon: true, badgeBg: "bg-[#fef3c7]", badgeText: "text-[#b45309]", icon: PenTool },
  { id: "payment", label: "Payment", pro: true, comingSoon: true, badgeBg: "bg-[#fef3c7]", badgeText: "text-[#b45309]", icon: CreditCard },
  { id: "file_upload", label: "File Upload", pro: true, comingSoon: true, badgeBg: "bg-[#fef3c7]", badgeText: "text-[#b45309]", icon: Upload },
  { id: "scheduler", label: "Scheduler", comingSoon: true, badgeBg: "bg-[#fef3c7]", badgeText: "text-[#b45309]", icon: Clock },
];

const OTHER_RIGHT: ElementOption[] = [
  { id: "welcome_screen", label: "Welcome Screen", action: "welcome", badgeBg: "bg-[#f4f4f5]", badgeText: "text-[#52525b]", icon: Monitor },
  { id: "partial_submit", label: "Partial Submit Point", pro: true, comingSoon: true, badgeBg: "bg-[#f4f4f5]", badgeText: "text-[#52525b]", icon: Filter },
  { id: "statement", label: "Statement", type: "statement", badgeBg: "bg-[#f4f4f5]", badgeText: "text-[#52525b]", icon: Quote },
  { id: "question_group", label: "Question Group", comingSoon: true, badgeBg: "bg-[#f4f4f5]", badgeText: "text-[#52525b]", icon: Layers },
  { id: "end_screen", label: "End Screen", action: "ending", badgeBg: "bg-[#f4f4f5]", badgeText: "text-[#52525b]", icon: LayoutGrid },
  { id: "redirect_url", label: "Redirect to URL", pro: true, comingSoon: true, badgeBg: "bg-[#f4f4f5]", badgeText: "text-[#52525b]", icon: ExternalLink },
];

export function AddElementsModal({
  form,
  importText,
  importing,
  onImportTextChange,
  onBulkImport,
  onAddQuestion,
  onOpenWelcome,
  onOpenEnding,
  onBrowseApps,
  onFormUpdated,
  onClose,
}: AddElementsModalProps) {
  const [tab, setTab] = useState<"elements" | "import" | "ai">("elements");
  const [search, setSearch] = useState("");
  const [aiInstruction, setAiInstruction] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const { listening, toggleListening } = useVoiceInput((text) =>
    setAiInstruction((prev) => (prev ? `${prev} ${text}` : text))
  );

  const q = search.trim().toLowerCase();
  const filterList = (items: ElementOption[]) =>
    !q ? items : items.filter((item) => item.label.toLowerCase().includes(q));

  const handleSelectElement = (item: ElementOption) => {
    if (item.comingSoon) {
      toast.info(`${item.label} is coming soon!`);
      return;
    }
    if (item.action === "welcome") {
      onOpenWelcome();
      onClose();
      return;
    }
    if (item.action === "ending") {
      onOpenEnding();
      onClose();
      return;
    }
    if (item.type) {
      onAddQuestion(item.type);
    }
  };

  const handleCreateWithAi = async () => {
    const clean = aiInstruction.trim();
    if (clean.length < 3 || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await apiFetch<{
        form: FormDetail;
        summary: string;
      }>(`/forms/${form.id}/ai-edit`, {
        method: "POST",
        body: JSON.stringify({ instruction: clean }),
      });
      onFormUpdated(res.form);
      toast.success(res.summary || "Added elements with Feelform AI");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI update failed");
    } finally {
      setAiLoading(false);
    }
  };

  const renderElementRow = (item: ElementOption) => {
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelectElement(item)}
        className="group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[#f5f5f7] dark:hover:bg-white/10"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${item.badgeBg} ${item.badgeText}`}
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span
            className={`truncate text-xs font-medium ${
              item.comingSoon
                ? "text-[#71717a] dark:text-[#a1a1aa]"
                : "text-[#191919] dark:text-white"
            }`}
          >
            {item.label}
          </span>
        </span>
        {item.pro && (
          <Gem className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        )}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-[#1e1b24]">
        {/* Top Tab Bar */}
        <div className="flex items-center justify-between border-b border-[#e5e5e7] px-6 dark:border-white/10">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setTab("elements")}
              className={`border-b-2 py-3.5 text-xs font-medium transition-colors ${
                tab === "elements"
                  ? "border-[#191919] font-semibold text-[#191919] dark:border-white dark:text-white"
                  : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
              }`}
            >
              Add form elements
            </button>
            <button
              type="button"
              onClick={() => setTab("import")}
              className={`border-b-2 py-3.5 text-xs font-medium transition-colors ${
                tab === "import"
                  ? "border-[#191919] font-semibold text-[#191919] dark:border-white dark:text-white"
                  : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
              }`}
            >
              Import questions
            </button>
            <button
              type="button"
              onClick={() => setTab("ai")}
              className={`border-b-2 py-3.5 text-xs font-medium transition-colors ${
                tab === "ai"
                  ? "border-[#191919] font-semibold text-[#191919] dark:border-white dark:text-white"
                  : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
              }`}
            >
              Create with AI
            </button>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#6f6f6f] hover:bg-[#f2f2f2] dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab 1: Add form elements */}
        {tab === "elements" && (
          <div className="grid flex-1 gap-6 overflow-y-auto p-6 md:grid-cols-[210px_1fr]">
            {/* Left Sidebar */}
            <aside className="space-y-5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#847e85]" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search form elements"
                  className="w-full rounded-lg border border-[#d4d4d8] bg-white py-2 pr-3 pl-8 text-xs text-[#191919] placeholder:text-[#847e85] focus:border-[#191919] focus:outline-none dark:border-white/15 dark:bg-[#141218] dark:text-white"
                />
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-semibold text-[#191919] dark:text-white">
                  Recommended
                </h3>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => toast.info("Video and Audio is coming soon!")}
                    className="flex w-full items-center justify-between rounded-lg border border-[#e5e5e7] px-2.5 py-2 text-left hover:bg-[#fafafa] dark:border-white/10 dark:hover:bg-white/5"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-[#191919] dark:text-white">
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-[#dbeafe] text-[#1d4ed8]">
                        <Video className="h-3 w-3" />
                      </span>
                      Video and Audio
                    </span>
                    <Gem className="h-3.5 w-3.5 text-emerald-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddQuestion("short_text")}
                    className="flex w-full items-center gap-2 rounded-lg border border-[#e5e5e7] px-2.5 py-2 text-left text-xs font-medium text-[#191919] hover:bg-[#fafafa] dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-[#dbeafe] text-[#1d4ed8]">
                      <Minus className="h-3 w-3" />
                    </span>
                    Short Text
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddQuestion("multiple_choice")}
                    className="flex w-full items-center gap-2 rounded-lg border border-[#e5e5e7] px-2.5 py-2 text-left text-xs font-medium text-[#191919] hover:bg-[#fafafa] dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-[#ede9fe] text-[#6d28d9]">
                      <ListOrdered className="h-3 w-3" />
                    </span>
                    Multiple Choice
                  </button>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-semibold text-[#191919] dark:text-white">
                  Connect to apps
                </h3>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onBrowseApps();
                      onClose();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg border border-[#e5e5e7] px-2.5 py-2 text-left text-xs font-medium text-[#191919] hover:bg-[#fafafa] dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-[#ff7a59] text-[10px] font-bold text-white">
                      HS
                    </span>
                    Hubspot
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBrowseApps();
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-[#e5e5e7] px-2.5 py-2 text-left hover:bg-[#fafafa] dark:border-white/10 dark:hover:bg-white/5"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-[#191919] dark:text-white">
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-[#00a1e0] text-[10px] font-bold text-white">
                        SF
                      </span>
                      Salesforce
                    </span>
                    <Gem className="h-3.5 w-3.5 text-emerald-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBrowseApps();
                      onClose();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg border border-[#e5e5e7] px-2.5 py-2 text-left text-xs font-medium text-[#191919] hover:bg-[#fafafa] dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                  >
                    <LayoutGrid className="h-4 w-4 text-[#6f6f6f]" />
                    Browse all apps
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Multi-Column Categories */}
            <div className="space-y-6">
              {/* Row 1: Contact info | Choice | Rating & ranking */}
              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <h4 className="mb-2 px-2 text-xs font-semibold text-[#191919] dark:text-white">
                    Contact info
                  </h4>
                  <div className="space-y-0.5">
                    {filterList(CONTACT_INFO).map(renderElementRow)}
                  </div>
                </div>
                <div>
                  <h4 className="mb-2 px-2 text-xs font-semibold text-[#191919] dark:text-white">
                    Choice
                  </h4>
                  <div className="space-y-0.5">
                    {filterList(CHOICE).map(renderElementRow)}
                  </div>
                </div>
                <div>
                  <h4 className="mb-2 px-2 text-xs font-semibold text-[#191919] dark:text-white">
                    Rating &amp; ranking
                  </h4>
                  <div className="space-y-0.5">
                    {filterList(RATING_RANKING).map(renderElementRow)}
                  </div>
                </div>
              </div>

              {/* Row 2: Text & Video | Other (2 cols) */}
              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <h4 className="mb-2 px-2 text-xs font-semibold text-[#191919] dark:text-white">
                    Text &amp; Video
                  </h4>
                  <div className="space-y-0.5">
                    {filterList(TEXT_VIDEO).map(renderElementRow)}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <h4 className="mb-2 px-2 text-xs font-semibold text-[#191919] dark:text-white">
                    Other
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-0.5">
                      {filterList(OTHER_LEFT).map(renderElementRow)}
                    </div>
                    <div className="space-y-0.5">
                      {filterList(OTHER_RIGHT).map(renderElementRow)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Import questions */}
        {tab === "import" && (
          <div className="space-y-4 p-6">
            <p className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
              Paste questions (one per line) to import them in bulk as short-text
              questions:
            </p>
            <textarea
              rows={8}
              value={importText}
              onChange={(e) => onImportTextChange(e.target.value)}
              placeholder={"What is your full name?\nWhat is your email address?\nHow did you hear about us?"}
              className="w-full rounded-xl border border-[#d4d4d8] bg-white p-3 text-xs text-[#191919] focus:border-[#191919] focus:outline-none dark:border-white/15 dark:bg-[#141218] dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#e5e5e7] px-4 py-2 text-xs font-medium dark:border-white/15"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={importing || !importText.trim()}
                onClick={onBulkImport}
                className="rounded-lg bg-[#191919] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-[#191919]"
              >
                {importing ? "Importing..." : "Import questions"}
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Create with AI */}
        {tab === "ai" && (
          <div className="space-y-4 p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-[#191919] dark:text-white">
                Add or modify questions with Feelform AI
              </h3>
            </div>
            <p className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
              Describe the questions you want to add or speak your prompt using
              the microphone.
            </p>
            <div className="rounded-xl border border-[#d4d4d8] bg-white p-3 dark:border-white/15 dark:bg-[#141218]">
              <textarea
                rows={4}
                value={aiInstruction}
                onChange={(e) => setAiInstruction(e.target.value)}
                placeholder="E.g. Add an NPS question and a follow-up long text question asking why they gave that score"
                className="w-full resize-none bg-transparent text-xs text-[#191919] placeholder:text-[#847e85] focus:outline-none dark:text-white"
              />
              <div className="mt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    listening
                      ? "bg-red-500 text-white"
                      : "bg-[#f2f2f2] text-[#3f3f46] hover:bg-[#e5e5e7] dark:bg-white/10 dark:text-white"
                  }`}
                >
                  {listening ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                  {listening ? "Stop listening" : "Speak with Fy"}
                </button>
                <button
                  type="button"
                  disabled={aiInstruction.trim().length < 3 || aiLoading}
                  onClick={() => void handleCreateWithAi()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-[#191919]"
                >
                  {aiLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {aiLoading ? "Generating..." : "Add with AI"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

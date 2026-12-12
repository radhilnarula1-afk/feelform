import { create } from "zustand";
import type { FormDetail } from "@/shared/types/api";
import type { Question } from "@/shared/types/question";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface BuilderState {
  form: FormDetail | null;
  selectedQuestionId: string | null;
  saveStatus: SaveStatus;
  setForm: (form: FormDetail) => void;
  selectQuestion: (id: string | null) => void;
  setSaveStatus: (status: SaveStatus) => void;
  updateFormMeta: (patch: Partial<Pick<FormDetail, "title" | "theme" | "settings" | "status" | "slug">>) => void;
  addQuestionLocal: (q: Question) => void;
  updateQuestionLocal: (
    id: string,
    patch: Partial<Omit<Question, "settings">> & { settings?: Question["settings"] }
  ) => void;
  removeQuestionLocal: (id: string) => void;
  reorderQuestionsLocal: (orderedIds: string[]) => void;
}

export const useBuilderStore = create<BuilderState>((set) => ({
  form: null,
  selectedQuestionId: null,
  saveStatus: "idle",

  setForm: (form) =>
    set((state) => ({
      form,
      selectedQuestionId:
        state.selectedQuestionId &&
        form.questions.some((q) => q.id === state.selectedQuestionId)
          ? state.selectedQuestionId
          : form.questions[0]?.id ?? null,
    })),

  selectQuestion: (id) => set({ selectedQuestionId: id }),

  setSaveStatus: (saveStatus) => set({ saveStatus }),

  updateFormMeta: (patch) =>
    set((state) =>
      state.form ? { form: { ...state.form, ...patch } } : state
    ),

  addQuestionLocal: (q) =>
    set((state) => {
      if (!state.form) return state;
      return {
        form: {
          ...state.form,
          questions: [...state.form.questions, q],
        },
        selectedQuestionId: q.id,
      };
    }),

  updateQuestionLocal: (id, patch) =>
    set((state) => {
      if (!state.form) return state;
      return {
        form: {
          ...state.form,
          questions: state.form.questions.map((q) =>
            q.id === id ? ({ ...q, ...patch } as Question) : q
          ),
        },
      };
    }),

  removeQuestionLocal: (id) =>
    set((state) => {
      if (!state.form) return state;
      const next = state.form.questions
        .filter((q) => q.id !== id)
        .map((q, idx) => ({ ...q, position: idx }));
      const nextSelected =
        state.selectedQuestionId === id
          ? next[0]?.id ?? null
          : state.selectedQuestionId;
      return {
        form: { ...state.form, questions: next },
        selectedQuestionId: nextSelected,
      };
    }),

  reorderQuestionsLocal: (orderedIds) =>
    set((state) => {
      if (!state.form) return state;
      const map = new Map(state.form.questions.map((q) => [q.id, q]));
      const reordered = orderedIds
        .map((id, idx) => {
          const q = map.get(id);
          return q ? { ...q, position: idx } : null;
        })
        .filter((q): q is Question => q !== null);
      return {
        form: { ...state.form, questions: reordered },
      };
    }),
}));

import type { Answers, AnswerValue, Question } from "@/shared/types/question";
import { validateAnswer } from "@/shared/lib/validation";

export type RunnerStatus = "welcome" | "question" | "submitting" | "done";

export interface RunnerState {
  status: RunnerStatus;
  index: number;
  history: number[];
  direction: 1 | -1;
  answers: Answers;
  error: string | null;
  submitError: string | null;
}

export type RunnerAction =
  | { type: "START" }
  | { type: "SET_ANSWER"; questionId: string; value: AnswerValue }
  | { type: "NEXT"; questions: Question[]; targetIndex?: number }
  | { type: "SET_ERROR"; message: string }
  | { type: "PREV" }
  | { type: "GO_TO"; index: number }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_OK" }
  | { type: "SUBMIT_FAIL"; message: string; fieldIndex?: number }
  | { type: "RESET"; hasWelcome: boolean };

export function createInitialRunnerState(hasWelcome: boolean): RunnerState {
  return {
    status: hasWelcome ? "welcome" : "question",
    index: 0,
    history: [],
    direction: 1,
    answers: {},
    error: null,
    submitError: null,
  };
}

export function formRunnerReducer(
  state: RunnerState,
  action: RunnerAction
): RunnerState {
  switch (action.type) {
    case "START":
      return {
        ...state,
        status: "question",
        index: 0,
        history: [],
        direction: 1,
        error: null,
        submitError: null,
      };

    case "SET_ANSWER":
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.questionId]: action.value,
        },
        error: null,
        submitError: null,
      };

    case "SET_ERROR":
      return {
        ...state,
        error: action.message,
      };

    case "NEXT": {
      const current = action.questions[state.index];
      if (!current) return state;

      const val = state.answers[current.id] ?? null;
      const err = validateAnswer(current, val);
      if (err) {
        return { ...state, error: err };
      }

      const nextIdx =
        action.targetIndex !== undefined ? action.targetIndex : state.index + 1;
      if (nextIdx < 0 || nextIdx >= action.questions.length) {
        return state;
      }

      return {
        ...state,
        history: [...state.history, state.index],
        index: nextIdx,
        direction: 1,
        error: null,
      };
    }

    case "PREV": {
      if (state.history.length > 0) {
        const prevIdx = state.history[state.history.length - 1];
        return {
          ...state,
          history: state.history.slice(0, -1),
          index: prevIdx,
          direction: -1,
          error: null,
          submitError: null,
        };
      }
      if (state.index <= 0) return state;
      return {
        ...state,
        index: state.index - 1,
        direction: -1,
        error: null,
        submitError: null,
      };
    }

    case "GO_TO":
      return {
        ...state,
        status: "question",
        index: Math.max(0, action.index),
        direction: action.index >= state.index ? 1 : -1,
        error: null,
      };

    case "SUBMIT_START":
      return {
        ...state,
        status: "submitting",
        error: null,
        submitError: null,
      };

    case "SUBMIT_OK":
      return {
        ...state,
        status: "done",
        error: null,
        submitError: null,
      };

    case "SUBMIT_FAIL":
      return {
        ...state,
        status: "question",
        index: action.fieldIndex !== undefined ? action.fieldIndex : state.index,
        error: action.fieldIndex !== undefined ? action.message : null,
        submitError: action.fieldIndex === undefined ? action.message : null,
      };

    case "RESET":
      return createInitialRunnerState(action.hasWelcome);
  }
}

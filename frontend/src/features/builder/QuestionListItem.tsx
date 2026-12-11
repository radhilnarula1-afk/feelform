"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, GripVertical, Trash2 } from "lucide-react";
import type { Question } from "@/shared/types/question";
import { questionRegistry } from "@/question-types/registry";
import { cn } from "@/shared/lib/utils";

interface QuestionListItemProps {
  question: Question;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function QuestionListItem({
  question,
  index,
  selected,
  onSelect,
  onDuplicate,
  onDelete,
}: QuestionListItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const Icon = questionRegistry[question.type].icon;

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      onClick={onSelect}
      className={cn(
        "group flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2.5 text-sm transition-colors",
        selected
          ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]"
          : "border-transparent bg-white hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]/50"
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab touch-none rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--ink-secondary)]">
          {index + 1}
        </span>
        <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-secondary)]" />
        <span className="truncate font-medium text-[var(--ink-primary)]">
          {question.title || "Untitled question"}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          title="Duplicate question"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="rounded p-1 text-[var(--ink-muted)] hover:bg-white hover:text-[var(--ink-primary)]"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Delete question"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="rounded p-1 text-[var(--ink-muted)] hover:bg-white hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}

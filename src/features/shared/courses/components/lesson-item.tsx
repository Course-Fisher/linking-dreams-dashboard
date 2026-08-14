"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ClockIcon,
  FileTextIcon,
  GripVerticalIcon,
  PlayIcon,
} from "lucide-react";
import { CreatorBadge } from "#/components/shared/creator-badge";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Badge } from "#/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/components/ui/item";
import type { ICreateLessonPayload } from "#/features/shared/lessons/schema";
import type { ILesson } from "#/features/shared/lessons/types";
import { cn } from "#/lib/utils";
import { LessonForm } from "./lesson-form";
import { RowActions } from "./row-actions";

interface LessonItemProps {
  item: ILesson;
  onTogglePublish: () => void;
  isTogglePending?: boolean;
  isEditOpen: boolean;
  onEditOpenChange: (open: boolean) => void;
  onEditSubmit: (values: ICreateLessonPayload) => void;
  isEditPending: boolean;
  isDeleteOpen: boolean;
  onDeleteOpenChange: (open: boolean) => void;
  onDelete: () => void;
  isDeletePending: boolean;
}

const TYPE_META = {
  video: { label: "Video", icon: PlayIcon },
  article: { label: "Article", icon: FileTextIcon },
} as const;

function formatDuration(seconds?: number) {
  if (!seconds) return null;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function LessonItem({
  item,
  onTogglePublish,
  isTogglePending,
  isEditOpen,
  onEditOpenChange,
  onEditSubmit,
  isEditPending,
  isDeleteOpen,
  onDeleteOpenChange,
  onDelete,
  isDeletePending,
}: LessonItemProps) {
  const hasContent = item.type === "video" ? !!item.videoUrl : !!item.content;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(isDragging ? { opacity: 0.6 } : {}),
  };

  const meta = TYPE_META[item.type] ?? TYPE_META.video;
  const duration = formatDuration(item.videoDuration);

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "rounded-lg border",
          item.isPublished && "border-primary/40",
        )}
      >
        <Item
          variant={item.isPublished ? "default" : "muted"}
          className="border-none"
        >
          <ItemMedia
            variant="icon"
            aria-label={`Drag to reorder lesson "${item.title}"`}
            {...attributes}
            {...listeners}
          >
            <GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              <button
                type="button"
                onClick={() => onEditOpenChange(true)}
                className="flex min-w-0 items-center gap-1.5 truncate text-left hover:underline"
              >
                <span className="truncate">
                  {item.order}. {item.title}
                </span>
              </button>
              {item.isFreePreview && (
                <Badge variant="info" className="shrink-0">
                  Free preview
                </Badge>
              )}
              <Badge
                variant={item.isPublished ? "success" : "neutral"}
                className="shrink-0"
              >
                {item.isPublished ? "Published" : "Draft"}
              </Badge>
              <CreatorBadge isAdminCreated={item.isAdminCreated} />
            </ItemTitle>
            <ItemDescription>
              {meta.label}
              {duration && (
                <>
                  {" · "}
                  <ClockIcon className="mb-0.5 inline size-3" /> {duration}
                </>
              )}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <RowActions
              noun="lesson"
              isPublished={item.isPublished}
              onTogglePublish={onTogglePublish}
              isTogglePending={isTogglePending}
              publishBlockedReason={
                hasContent
                  ? undefined
                  : item.type === "video"
                    ? "Add a video before publishing"
                    : "Add content before publishing"
              }
              onEdit={() => onEditOpenChange(true)}
              onDelete={() => onDeleteOpenChange(true)}
            />
          </ItemActions>
        </Item>
      </div>

      <FormDialog
        title="Edit lesson"
        description="Update the lesson content"
        open={isEditOpen}
        onOpenChange={onEditOpenChange}
      >
        <LessonForm
          initialValues={item}
          onSubmit={onEditSubmit}
          isPending={isEditPending}
          onCancel={() => onEditOpenChange(false)}
        />
      </FormDialog>

      {isDeleteOpen && (
        <DeleteDialog
          title={`Delete "${item.title}"?`}
          description="This lesson and its content will be permanently deleted. This cannot be undone."
          confirmLabel="Delete lesson"
          isOpen={isDeleteOpen}
          onOpenChange={onDeleteOpenChange}
          isPending={isDeletePending}
          onConfirm={onDelete}
        />
      )}
    </>
  );
}

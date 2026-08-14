"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon } from "lucide-react";
import { CreatorBadge } from "#/components/shared/creator-badge";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "#/components/ui/item";
import type { ICreateSectionPayload } from "#/features/shared/sections/schema";
import type { ISection } from "#/features/shared/sections/types";
import { cn } from "#/lib/utils";
import { RowActions } from "./row-actions";
import { SectionForm } from "./section-form";

interface SectionItemProps {
  item: ISection;
  index: number;
  onTogglePublish: () => void;
  isTogglePending?: boolean;
  isEditOpen: boolean;
  onEditOpenChange: (open: boolean) => void;
  onEditSubmit: (values: ICreateSectionPayload) => void;
  isEditPending: boolean;
  isDeleteOpen: boolean;
  onDeleteOpenChange: (open: boolean) => void;
  onDelete: () => void;
  isDeletePending: boolean;
  onSelect: () => void;
  courseIsFree?: boolean;
  courseIsPublished?: boolean;
}

export function SectionItem({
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
  onSelect,
  courseIsFree,
  courseIsPublished,
}: SectionItemProps) {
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

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
      >
        <div
          className={cn(
            "group rounded-lg border bg-card transition-colors duration-200",
            "hover:border-primary/30",
            item.isPublished && "border-primary/40",
            isDragging && "border-primary/50 ring-2 ring-primary/20",
          )}
        >
          <div className="flex w-full items-center justify-between gap-1.5 pr-2 pl-1">
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                {...attributes}
                {...listeners}
                aria-label={`Drag to reorder section "${item.title}"`}
                className="shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing"
              >
                <GripVerticalIcon />
              </Button>

              <button
                type="button"
                onClick={onSelect}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
              >
                <Item
                  variant="default"
                  className="w-full gap-3 border-none bg-transparent p-0"
                >
                  <ItemContent>
                    <ItemTitle>
                      <span className="truncate">
                        {item.order}. {item.title}
                      </span>
                      <Badge
                        variant={item.isPublished ? "success" : "neutral"}
                        className="shrink-0"
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </Badge>
                      <CreatorBadge isAdminCreated={item.isAdminCreated} />
                    </ItemTitle>
                    <ItemDescription>
                      {item.lessonsCount}{" "}
                      {item.lessonsCount === 1 ? "lesson" : "lessons"}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </button>
            </div>

            <ItemActions>
              <RowActions
                noun="section"
                isPublished={item.isPublished}
                onTogglePublish={onTogglePublish}
                isTogglePending={isTogglePending}
                publishBlockedReason={
                  (item.lessonsCount ?? 0) === 0
                    ? "Add a lesson before publishing"
                    : undefined
                }
                onEdit={() => onEditOpenChange(true)}
                onDelete={() => onDeleteOpenChange(true)}
              />
            </ItemActions>
          </div>
        </div>
      </div>

      <FormDialog
        title="Edit section"
        description="Update the content of the section"
        open={isEditOpen}
        onOpenChange={onEditOpenChange}
      >
        <SectionForm
          initialValues={item}
          onSubmit={onEditSubmit}
          isPending={isEditPending}
          onCancel={() => onEditOpenChange(false)}
          courseIsFree={courseIsFree}
          courseIsPublished={courseIsPublished}
        />
      </FormDialog>

      {isDeleteOpen && (
        <DeleteDialog
          title={`Delete "${item.title}"?`}
          description={
            (item.lessonsCount ?? 0) > 0
              ? `This section and its ${item.lessonsCount} ${
                  item.lessonsCount === 1 ? "lesson" : "lessons"
                } will be permanently deleted. This cannot be undone.`
              : "This section will be permanently deleted. This cannot be undone."
          }
          confirmLabel="Delete section"
          isOpen={isDeleteOpen}
          onOpenChange={onDeleteOpenChange}
          isPending={isDeletePending}
          onConfirm={onDelete}
        />
      )}
    </>
  );
}

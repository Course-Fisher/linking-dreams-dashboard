"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Link } from "@tanstack/react-router";
import { EditIcon, GripVerticalIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { Button } from "#/components/ui/button";
import {
  useDeleteSection,
  useUpdateSection,
} from "#/features/shared/courses/api-sections";
import { SectionForm } from "#/features/shared/courses/components/section-form";
import type { ISection } from "#/features/shared/courses/types/section";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

export function SectionItem({
  item,
  isAdmin,
}: {
  item: ISection;
  isAdmin?: boolean;
}) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const updateMutation = useUpdateSection(item.courseId, () =>
    setIsEditOpen(false),
  );
  const deleteMutation = useDeleteSection(item.courseId, () =>
    setIsDeleteOpen(false),
  );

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
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <>
      <div ref={setNodeRef} style={style}>
        <Item variant={item.isPublished ? "primary" : "muted"}>
          <ItemMedia variant="icon" {...attributes} {...listeners}>
            <GripVerticalIcon className="cursor-grab active:cursor-grabbing" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              <Link
                to={
                  isAdmin
                    ? "/admin/courses/$courseId/lessons/$sectionId"
                    : "/instructor/courses/$courseId/lessons/$sectionId"
                }
                params={{ courseId: item.courseId, sectionId: item.id }}
              >
                {item.title}
              </Link>
              {item.lessonsCount !== undefined && (
                <Badge variant="outline" className="ml-2">
                  {item.lessonsCount} {item.lessonsCount === 1 ? "lesson" : "lessons"}
                </Badge>
              )}
            </ItemTitle>
            <ItemDescription>
              {item.description}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsEditOpen(true)}
            >
              <EditIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsDeleteOpen(true)}
            >
              <TrashIcon />
            </Button>
          </ItemActions>
        </Item>
      </div>

      {isEditOpen && (
        <EditDialog
          title="Edit"
          description="Update the content of the section"
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
        >
          <SectionForm
            initialValues={item}
            onSubmit={(values) =>
              updateMutation.mutate({ id: item.id, data: values })
            }
            isPending={updateMutation.isPending}
          />
        </EditDialog>
      )}

      {isDeleteOpen && (
        <DeleteDialog
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          isPending={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(item.id)}
        />
      )}
    </>
  );
}

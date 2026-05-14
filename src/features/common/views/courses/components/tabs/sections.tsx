"use client";

import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { EditDialog } from "#/components/common/dialog/edit-dialog";
import { LoadingState } from "#/components/common/loading-state";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import {
  getSectionsOptions,
  useCreateSection,
  useDeleteSection,
  useUpdateSection,
} from "#/features/common/api";
import { SectionForm } from "#/features/common/components/form/section";
import type { ISection } from "#/features/common/types";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { useQuery } from "@tanstack/react-query";
import { EditIcon, GripVerticalIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

function CourseSectionItem({ item }: { item: ISection }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const updateMutation = useUpdateSection(item.courseId, () =>
    setIsEditOpen(false),
  );
  const deleteMutation = useDeleteSection(item.courseId, () =>
    setIsDeleteOpen(false),
  );

  return (
    <>
      <Item variant={item.isPublished ? "primary" : "muted"}>
        <ItemMedia variant="icon">
          <GripVerticalIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{item.title}</ItemTitle>
          <ItemDescription>{item.description}</ItemDescription>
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

export function CourseSectionTab({
  courseId,
  isAdmin,
}: {
  courseId: string;
  isAdmin?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading } = useQuery(getSectionsOptions(courseId));

  const createMutation = useCreateSection(courseId, () => setIsOpen(false));

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Course Sections</CardTitle>
          <CardDescription>Manage sections</CardDescription>
          {!isAdmin && (
            <CardAction>
              <CreateDialog
                title="Create Section"
                description="Create new section"
                isOpen={isOpen}
                onOpenChange={setIsOpen}
              >
                <SectionForm
                  onSubmit={(values) => createMutation.mutate(values)}
                  isPending={createMutation.isPending}
                />
              </CreateDialog>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {data?.data.map((item) => (
                <CourseSectionItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

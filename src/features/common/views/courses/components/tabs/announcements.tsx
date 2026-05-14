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
  getCourseAnnouncementsOptions,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  useUpdateAnnouncement,
} from "#/features/common/api";
import { AnnouncementForm } from "#/features/common/components/form/announcement";
import type { IAnnouncement } from "#/features/common/types";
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

function CourseAnnouncementItem({
  item,
  courseId,
}: {
  item: IAnnouncement;
  courseId: string;
}) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const updateMutation = useUpdateAnnouncement(courseId, () =>
    setIsEditOpen(false),
  );
  const deleteMutation = useDeleteAnnouncement(courseId, () =>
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
          <ItemDescription>{item.content}</ItemDescription>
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
          description="Update the content of the announcement"
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
        >
          <AnnouncementForm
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

export function CourseAnnouncementsTab({
  courseId,
}: {
  courseId: string;
  isAdmin?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading } = useQuery(getCourseAnnouncementsOptions(courseId));

  const createMutation = useCreateAnnouncement(courseId, () =>
    setIsOpen(false),
  );

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Course Announcements</CardTitle>
          <CardDescription>Manage announcements</CardDescription>
          <CardAction>
            <CreateDialog
              title="Create Announcement"
              description="Create new announcement"
              isOpen={isOpen}
              onOpenChange={setIsOpen}
            >
              <AnnouncementForm
                onSubmit={(values) => createMutation.mutate(values)}
                isPending={createMutation.isPending}
              />
            </CreateDialog>
          </CardAction>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {data?.data.map((item) => (
                <CourseAnnouncementItem
                  key={item.id}
                  item={item}
                  courseId={courseId}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

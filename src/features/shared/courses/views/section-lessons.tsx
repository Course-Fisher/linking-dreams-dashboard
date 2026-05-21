"use client";

import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import { LoadingState } from "#/components/shared/loading-state";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import {
  getLessonsOptions,
  useCreateLesson,
} from "#/features/shared/courses/api-lessons";
import { LessonForm } from "#/features/shared/courses/components/lesson-form";
import { LessonList } from "#/features/shared/courses/components/lesson-list";
import type { ICreateLessonPayload } from "#/features/shared/courses/schemas/lesson";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function CourseSectionLessonsView({
  sectionId,
}: {
  sectionId: string;
}) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: lessonsData, isLoading: lessonsLoading } = useQuery(
    getLessonsOptions(sectionId),
  );

  const lessons = lessonsData?.data ?? [];

  const createMutation = useCreateLesson(sectionId);

  function handleCreate(values: ICreateLessonPayload) {
    createMutation.mutate(values, {
      onSuccess: () => setIsCreateOpen(false),
    });
  }

  return (
    <div className="py-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Lessons</CardTitle>
          <CardDescription>Manage lessons in this section</CardDescription>
          <CardAction>
            <CreateDialog
              title="Create Lesson"
              description="Add a lesson to this section"
              isOpen={isCreateOpen}
              onOpenChange={setIsCreateOpen}
            >
              <LessonForm
                onSubmit={handleCreate}
                isPending={createMutation.isPending}
              />
            </CreateDialog>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {lessonsLoading ? (
              <LoadingState />
            ) : lessons.length === 0 ? (
              <Empty>
                <EmptyTitle>No lessons</EmptyTitle>
                <EmptyDescription>
                  No lessons in this section yet.
                </EmptyDescription>
              </Empty>
            ) : (
              <LessonList lessons={lessons} sectionId={sectionId} />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

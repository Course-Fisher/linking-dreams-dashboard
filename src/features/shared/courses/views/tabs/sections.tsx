"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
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
import {
  getSectionsOptions,
  useCreateSection,
} from "#/features/shared/courses/api-sections";
import { SectionForm } from "#/features/shared/courses/components/section-form";
import { SectionList } from "#/features/shared/courses/components/section-list";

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

  const sections = data?.data ?? [];

  return (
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
          <SectionList
            sections={sections}
            courseId={courseId}
            isAdmin={isAdmin}
          />
        )}
      </CardContent>
    </Card>
  );
}

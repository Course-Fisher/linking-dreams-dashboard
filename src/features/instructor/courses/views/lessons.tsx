import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { LessonForm } from "#/features/common/components/form/lesson";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  getInstructorLessonsOptions,
  useCreateInstructorLesson,
  useDeleteInstructorLesson,
  useUpdateInstructorLesson,
} from "../api";

import { DataTableActions } from "#/components/common/table/data-table-actions";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { CheckIcon, XIcon } from "lucide-react";

const InstructorLessonsView = ({
  courseId,
  sectionId,
}: {
  courseId: string;
  sectionId: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const createMutation = useCreateInstructorLesson(courseId, sectionId);
  const { data, isLoading } = useQuery(
    getInstructorLessonsOptions(courseId, sectionId),
  );
  const updateMutation = useUpdateInstructorLesson(courseId, sectionId);
  const deleteMutation = useDeleteInstructorLesson(courseId, sectionId);

  if (isLoading) return <LoadingState />;

  return (
    <div>
      <FeatureHeader
        title="Manage Lessons"
        description="Manage the lessons for this section. Click the button below to create a new lesson."
      >
        <CreateDialog
          title="Create Lesson"
          description="Enter the details for your new lesson. Click save when you're done."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <LessonForm
            onSubmit={(values) => {
              createMutation.mutate(values, {
                onSuccess: () => setIsOpen(false),
              });
            }}
            isPending={createMutation.isPending}
          />
        </CreateDialog>
      </FeatureHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data?.map((item) => (
          <Item
            key={item.id}
            variant="outline"
            className={cn(
              "border-yellow-400",
              item.isFreePreview && "border-green-400",
            )}
          >
            <ItemMedia variant="icon">
              <Button
                size="icon-sm"
                variant="ghost"
                disabled={updateMutation.isPending}
                onClick={() =>
                  updateMutation.mutate({
                    id: item.id,
                    data: { isPublished: !item.isPublished },
                  })
                }
              >
                {item.isPublished ? (
                  <CheckIcon className="h-4 w-4 text-green-400" />
                ) : (
                  <XIcon className="h-4 w-4 text-red-400" />
                )}
              </Button>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{item.title}</ItemTitle>
              <ItemDescription>{item.description}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <DataTableActions
                item={item}
                mutationUpdate={updateMutation}
                mutationDelete={deleteMutation}
                EditForm={LessonForm}
              />
            </ItemActions>
          </Item>
        ))}
      </div>
    </div>
  );
};

export default InstructorLessonsView;

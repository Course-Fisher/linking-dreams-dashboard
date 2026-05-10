import { useState } from "react";
import { CreateDialog } from "@/components/common/dialog/create-dialog";
import { CourseForm } from "@/features/common/components/form/course";
import { FeatureHeader } from "@/components/common/header/feature-header";
import type { ICreateCoursePayload } from "@/features/common/schemas/course";

interface CourseHeaderProps {
  title?: string;
  description?: string;
  canCreate?: boolean;
  onSubmit?: (values: ICreateCoursePayload) => void;
  isPending?: boolean;
}

export function CourseHeader({
  title = "My Courses",
  description = "Manage your courses and track student progress.",
  canCreate = false,
  onSubmit,
  isPending = false,
}: CourseHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (values: ICreateCoursePayload) => {
    if (onSubmit) {
      onSubmit(values);
      // Note: In this pattern, the parent view should handle closing the dialog
      // Or we can pass an onSuccess callback if needed.
    }
  };

  return (
    <FeatureHeader title={title} description={description}>
      {canCreate && (
        <CreateDialog
          title="Create Course"
          description="Enter the details for your new course. Click save when you're done."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <CourseForm
            onSubmit={(values) => {
              if (onSubmit) {
                onSubmit(values);
                setIsOpen(false); // Optimistically close or wait for parent
              }
            }}
            isPending={isPending}
          />
        </CreateDialog>
      )}
    </FeatureHeader>
  );
}




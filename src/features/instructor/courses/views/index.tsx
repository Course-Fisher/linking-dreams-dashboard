import { CreateDialog } from "#/components/common/dialog/create-dialog";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { CourseForm } from "#/features/common/components/form/course";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getInstructorCoursesOptions, useCreateInstructorCourse } from "../api";
import { columns } from "../components/columns/course";

const InstructorCoursesView = () => {
  const [isOpen, setIsOpen] = useState(false);

  const createCourse = useCreateInstructorCourse();
  const { data: courses, isLoading } = useQuery(getInstructorCoursesOptions());

  if (isLoading) return <LoadingState />;

  return (
    <div>
      <FeatureHeader
        title="Manage Courses"
        description="Manage the courses you are offering as an instructor. Click the button below to create a new course."
      >
        <CreateDialog
          title="Create Course"
          description="Enter the details for your new course. Click save when you're done."
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <CourseForm
            onSubmit={(values) => {
              createCourse.mutate(values, {
                onSuccess: () => setIsOpen(false),
              });
            }}
            isPending={createCourse.isPending}
          />
        </CreateDialog>
      </FeatureHeader>

      <DataTable
        columns={columns}
        data={courses || []}
        searchKey="title"
        searchPlaceholder="Search courses..."
      />
    </div>
  );
};

export default InstructorCoursesView;

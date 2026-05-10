import type { ICourse } from "@/components/common/types";
import { Button } from "@/components/ui/button";
import { CourseForm } from "@/features/common/components/form/course";
import { courseColumns } from "@/features/common/components/table/columns/course";
import { DataTableActions } from "@/components/common/table/data-table-actions";
import type { ColumnDef } from "@tanstack/react-table";
import { BookOpen } from "lucide-react";
import { useDeleteInstructorCourse, useUpdateInstructorCourse } from "../api";

const ActionCell = ({ course }: { course: ICourse }) => {
  const updateCourse = useUpdateInstructorCourse();
  const deleteCourse = useDeleteInstructorCourse();

  return (
    <DataTableActions
      entityName="Course"
      onDelete={() => deleteCourse.mutate(course.id)}
      isDeletePending={deleteCourse.isPending}
      editDialog={{
        title: "Edit Course",
        description: "Update your course details here.",
        content: (
          <CourseForm
            initialValues={course}
            onSubmit={(values) =>
              updateCourse.mutate({ id: course.id, data: values })
            }
            isPending={updateCourse.isPending}
          />
        ),
      }}
    >
      <Button variant="ghost" size="sm">
        <BookOpen className="mr-2 h-4 w-4" /> Curriculum
      </Button>
    </DataTableActions>
  );
};

export const columns: ColumnDef<ICourse>[] = [
  ...courseColumns,
  {
    id: "actions",
    cell: ({ row }) => <ActionCell course={row.original} />,
  },
];




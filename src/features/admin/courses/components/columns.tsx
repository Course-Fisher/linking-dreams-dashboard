import type { ColumnDef } from "@tanstack/react-table";
import { DataTableActions } from "@/components/common/table/data-table-actions";
import { CourseForm } from "@/features/common/components/form/course";
import { courseColumns } from "@/features/common/components/table/columns/course";
import { useUpdateAdminCourse, useDeleteAdminCourse } from "../api";
import type { ICourse } from "@/components/common/types";

const ActionCell = ({ course }: { course: ICourse }) => {
  const updateCourse = useUpdateAdminCourse();
  const deleteCourse = useDeleteAdminCourse();

  return (
    <DataTableActions
      entityName="Course"
      onDelete={() => deleteCourse.mutate(course.id)}
      isDeletePending={deleteCourse.isPending}
      editDialog={{
        title: "Moderate Course",
        description: "Review or adjust course settings.",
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
    />
  );
};

export const columns: ColumnDef<ICourse>[] = [
  ...courseColumns,
  {
    id: "actions",
    cell: ({ row }) => <ActionCell course={row.original} />,
  },
];




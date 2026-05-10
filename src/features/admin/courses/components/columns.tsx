import { DataTableActions } from "#/components/common/table/data-table-actions";
import { courseColumns } from "#/features/common/components/table/columns/course";
import type { ICourse } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import { useUpdateAdminCourse, useDeleteAdminCourse } from "../api";
import { CourseForm } from "#/features/common/components/form/course";

const ActionCell = ({ course }: { course: ICourse }) => {
  const updateCourse = useUpdateAdminCourse();
  const deleteCourse = useDeleteAdminCourse();

  return (
    <DataTableActions
      item={course}
      mutationUpdate={updateCourse}
      mutationDelete={deleteCourse}
      EditForm={(props) => <CourseForm {...props} />}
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

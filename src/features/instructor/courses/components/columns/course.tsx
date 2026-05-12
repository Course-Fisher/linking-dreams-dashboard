import { DataTableActions } from "#/components/common/table/data-table-actions";
import { CourseForm } from "#/features/common/components/form/course";
import { courseColumns } from "#/features/common/components/table/columns/course";
import type { ICourse } from "#/features/common/types";
import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useDeleteInstructorCourse,
  useUpdateInstructorCourse,
} from "../../api";

const ActionCell = ({ course }: { course: ICourse }) => {
  const updateCourse = useUpdateInstructorCourse();
  const deleteCourse = useDeleteInstructorCourse();

  return (
    <DataTableActions
      item={course}
      mutationUpdate={updateCourse}
      mutationDelete={deleteCourse}
      EditForm={CourseForm}
    />
  );
};

export const columns: ColumnDef<ICourse>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div>
        <Link
          to="/instructor/courses/$courseId"
          params={{ courseId: row.original.id }}
          className="font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm text-primary"
        >
          {row.original.title}
        </Link>
        <p className="text-sm text-muted-foreground max-w-72 truncate">
          {row.original.description}
        </p>
      </div>
    ),
  },
  ...courseColumns,
  {
    id: "actions",
    cell: ({ row }) => <ActionCell course={row.original} />,
  },
];

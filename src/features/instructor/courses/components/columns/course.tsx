import { DataTableActions } from "#/components/common/table/data-table-actions";
import { CourseForm } from "#/features/common/components/form/course";
import { courseColumns } from "#/features/common/components/table/columns/course";
import type { ICourse } from "#/features/common/types";
import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import {
  useUpdateCourse,
  useDeleteCourse,
} from "#/features/common/api/courses";

const ActionCell = ({ course }: { course: ICourse }) => {
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  return (
    <DataTableActions
      item={course}
      mutationUpdate={updateCourse}
      mutationDelete={deleteCourse}
      EditForm={CourseForm}
    />
  );
};

export const instructorCourseColumns: ColumnDef<ICourse>[] = [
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

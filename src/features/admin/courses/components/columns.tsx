import { Link, useNavigate } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { Button } from "#/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
  useDeleteCourse,
} from "#/features/common/api/courses";
import { courseColumns } from "#/features/common/components/table/columns/course";
import type { ICourse } from "#/features/common/types";

const ActionCell = ({ course }: { course: ICourse }) => {
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const deleteCourse = useDeleteCourse(() => setIsDeleteOpen(false));

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm">
            <span className="sr-only">Open menu</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="5" r="1" />
              <circle cx="12" cy="12" r="1" />
              <circle cx="12" cy="19" r="1" />
            </svg>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() =>
              navigate({
                to: "/admin/courses/$courseId/edit",
                params: { courseId: course.id },
              })
            }
          >
            <EditIcon className="size-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsDeleteOpen(true)}>
            <TrashIcon className="size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {isDeleteOpen && (
        <DeleteDialog
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          isPending={deleteCourse.isPending}
          onConfirm={() => deleteCourse.mutate(course.id)}
        />
      )}
    </>
  );
};

export const adminCoursesColumns: ColumnDef<ICourse>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div>
        <Link
          to="/admin/courses/$courseId"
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

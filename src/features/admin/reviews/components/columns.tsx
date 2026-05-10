import { DataTableActions } from "#/components/common/table/data-table-actions";
import { StarIcon } from "lucide-react";
import type { IReview } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import { useUpdateAdminReview, useDeleteAdminReview } from "../api";
import { ReviewForm } from "#/features/common/components/form/review";

const ActionCell = ({ review }: { review: IReview }) => {
  const updateReview = useUpdateAdminReview();
  const deleteReview = useDeleteAdminReview();

  return (
    <DataTableActions
      item={review}
      mutationUpdate={updateReview}
      mutationDelete={deleteReview}
      EditForm={(props) => <ReviewForm {...props} />}
    />
  );
};

export const columns: ColumnDef<IReview>[] = [
  {
    accessorKey: "student.name",
    header: "Student",
    cell: ({ row }) => row.original.student?.name || "Unknown",
  },
  {
    accessorKey: "course.title",
    header: "Course",
    cell: ({ row }) => row.original.course?.title || "Unknown",
  },
  {
    accessorKey: "rating",
    header: "Rating",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        {row.original.rating}{" "}
        <StarIcon className="size-3 fill-yellow-400 text-yellow-400" />
      </div>
    ),
  },
  {
    accessorKey: "comment",
    header: "Comment",
    cell: ({ row }) => (
      <div className="max-w-[300px] truncate" title={row.original.comment}>
        {row.original.comment}
      </div>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => <ActionCell review={row.original} />,
  },
];

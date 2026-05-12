import type { ColumnDef } from "@tanstack/react-table";
import { StarIcon } from "lucide-react";
import { DataTableActions } from "@/components/common/table/data-table-actions";
import { ReviewForm } from "@/features/common/components/form/review";
import { useUpdateAdminReview, useDeleteAdminReview } from "../api";
import type { IReview } from "../types";

const ActionCell = ({ review }: { review: IReview }) => {
  const updateReview = useUpdateAdminReview();
  const deleteReview = useDeleteAdminReview();

  return (
    <DataTableActions
      entityName="Review"
      onDelete={() => deleteReview.mutate(review.id)}
      isDeletePending={deleteReview.isPending}
      editDialog={{
        title: "Edit Review",
        description: "Adjust the rating or comment for this student review.",
        content: (
          <ReviewForm
            initialValues={review}
            onSubmit={(values) =>
              updateReview.mutate({ id: review.id, data: values })
            }
            isPending={updateReview.isPending}
          />
        ),
      }}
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




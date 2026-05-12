import type { IReview } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { StarIcon } from "lucide-react";

export const reviewColumns: ColumnDef<IReview>[] = [
  {
    accessorKey: "student.name",
    header: "Student",
  },
  {
    accessorKey: "course.title",
    header: "Course",
  },
  {
    accessorKey: "rating",
    header: "Rating",
    cell: ({ row }) => {
      const rating = row.original.rating;
      return (
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <StarIcon
              key={i}
              className={`size-4 ${
                i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
              }`}
            />
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: "comment",
    header: "Comment",
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => {
      return format(new Date(row.original.createdAt), "PPP");
    },
  },
];

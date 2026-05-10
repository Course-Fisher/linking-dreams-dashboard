import type { IWishlist } from "#/features/common/types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

export const wishlistColumns: ColumnDef<IWishlist>[] = [
  {
    id: "student_name",
    accessorKey: "student.name",
    header: "Student Name",
  },
  {
    accessorKey: "student.email",
    header: "Student Email",
  },
  {
    accessorKey: "course.title",
    header: "Course Title",
  },
  {
    accessorKey: "createdAt",
    header: "Wishlisted At",
    cell: ({ row }) => {
      return format(new Date(row.original.createdAt), "PPP");
    },
  },
];

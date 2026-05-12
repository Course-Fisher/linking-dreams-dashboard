import type { IWishlist } from "@/components/common/types";
import type { ColumnDef } from "@tanstack/react-table";

export const wishlistColumns: ColumnDef<IWishlist>[] = [
  {
    accessorKey: "student.name",
    header: "Student",
    cell: ({ row }) => row.original.student?.name || "Unknown",
  },
  {
    accessorKey: "student.email",
    header: "Email",
    cell: ({ row }) => row.original.student?.email || "Unknown",
  },
  {
    accessorKey: "course.title",
    header: "Course",
    cell: ({ row }) => row.original.course?.title || "Unknown",
  },
  {
    accessorKey: "course.price",
    header: "Price",
    cell: ({ row }) => {
      const price = row.original.course?.price || 0;
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(price);
    },
  },
  {
    accessorKey: "createdAt",
    header: "Added At",
    cell: ({ row }) => {
      return new Date(row.getValue("createdAt")).toLocaleDateString();
    },
  },
];


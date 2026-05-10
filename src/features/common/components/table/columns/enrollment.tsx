import type { IEnrollment } from "@/components/common/types";
import type { ColumnDef } from "@tanstack/react-table";

export const enrollmentColumns: ColumnDef<IEnrollment>[] = [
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
    accessorKey: "createdAt",
    header: "Enrolled Date",
    cell: ({ row }) => {
      return new Date(row.getValue("createdAt")).toLocaleDateString();
    },
  },
];


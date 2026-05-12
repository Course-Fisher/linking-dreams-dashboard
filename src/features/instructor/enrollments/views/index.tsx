import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { FeatureHeader } from "@/components/common/header/feature-header";
import { enrollmentColumns } from "@/features/common/components/table/columns/enrollment";
import { getInstructorEnrollmentsOptions } from "../api";

const InstructorEnrollmentsView = () => {
  const {
    data: enrollments,
    isLoading,
    isError,
    error,
  } = useQuery(getInstructorEnrollmentsOptions());

  if (isLoading) return <div>Loading enrollments...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Recent Enrollments"
        description="Track students joining your courses."
      />
      <DataTable
        columns={enrollmentColumns}
        data={enrollments || []}
        searchKey="student.name"
        searchPlaceholder="Search by student name..."
      />
    </div>
  );
};

export default InstructorEnrollmentsView;



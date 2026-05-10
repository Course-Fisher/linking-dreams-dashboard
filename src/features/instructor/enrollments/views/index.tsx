import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { enrollmentColumns } from "#/features/common/components/table/columns/enrollment";
import { useQuery } from "@tanstack/react-query";
import { getInstructorEnrollmentsOptions } from "../api";

const InstructorEnrollmentsView = () => {
  const { data: enrollments, isLoading } = useQuery(
    getInstructorEnrollmentsOptions(),
  );

  if (isLoading) return <LoadingState />;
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

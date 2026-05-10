import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { enrollmentColumns } from "#/features/common/components/table/columns/enrollment";
import { useQuery } from "@tanstack/react-query";
import { getAdminEnrollmentsOptions } from "../api";

const AdminEnrollmentsView = () => {
  const { data: enrollments, isLoading } = useQuery(
    getAdminEnrollmentsOptions(),
  );

  if (isLoading) return <LoadingState />;
  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Enrollments"
        description="Track student course participation across the platform."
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

export default AdminEnrollmentsView;

import { useQuery } from "@tanstack/react-query";
import { DataTable } from "#/components/common/table/data-table";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { enrollmentColumns } from "#/features/common/components/table/columns/enrollment";
import { getAdminEnrollmentsOptions } from "../api";

const AdminEnrollmentsView = () => {
  const {
    data: enrollments,
    isLoading,
    isError,
    error,
  } = useQuery(getAdminEnrollmentsOptions());

  if (isLoading) return <div>Loading enrollments...</div>;
  if (isError) return <div>Error: {error.message}</div>;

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

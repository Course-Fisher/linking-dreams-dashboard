import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getAdminStudentsOptions } from "../api";
import { columns } from "../components/columns";

const AdminStudentsView = () => {
  const { data: students, isLoading } = useQuery(getAdminStudentsOptions());

  if (isLoading) return <LoadingState />;
  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Student Directory"
        description="View and manage students registered on the platform."
      />
      <DataTable
        columns={columns}
        data={students || []}
        searchKey="name"
        searchPlaceholder="Search by name..."
      />
    </div>
  );
};

export default AdminStudentsView;

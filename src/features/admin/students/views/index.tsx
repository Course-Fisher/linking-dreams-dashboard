import { useQuery } from "@tanstack/react-query";
import { DataTable } from "#/components/common/table/data-table";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { columns } from "../components/columns";
import { getAdminStudentsOptions } from "../api";

const AdminStudentsView = () => {
  const { data: students, isLoading } = useQuery(getAdminStudentsOptions());

  if (isLoading) return <div>Loading students...</div>;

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

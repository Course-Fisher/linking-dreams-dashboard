import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { StudentHeader } from "@/features/common/components/headers/student";
import { columns } from "../components/columns";
import { getAdminStudentsOptions } from "../api";

const AdminStudentsView = () => {
  const { data: students, isLoading } = useQuery(getAdminStudentsOptions());

  if (isLoading) return <div>Loading students...</div>;

  return (
    <div className="space-y-4">
      <StudentHeader />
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

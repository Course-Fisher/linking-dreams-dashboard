import { FeatureHeader } from "@/components/common/header/feature-header";
import { DataTable } from "@/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getInstructorStudentsOptions } from "../api";
import { columns } from "../components/columns";

const InstructorStudentsView = () => {
  const {
    data: students,
    isLoading,
    isError,
    error,
  } = useQuery(getInstructorStudentsOptions());

  if (isLoading) return <div>Loading students...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="My Students"
        description="View and manage students enrolled in your courses."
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

export default InstructorStudentsView;


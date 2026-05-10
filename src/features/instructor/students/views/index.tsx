import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getInstructorStudentsOptions } from "../api";
import { studentColumns } from "../components/columns/student";

const InstructorStudentsView = () => {
  const { data: students, isLoading } = useQuery(
    getInstructorStudentsOptions(),
  );

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="My Students"
        description="View and manage students enrolled in your courses."
      />
      <DataTable
        columns={studentColumns}
        data={students || []}
        searchKey="name"
        searchPlaceholder="Search by name..."
      />
    </div>
  );
};

export default InstructorStudentsView;

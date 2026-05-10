import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getAdminCoursesOptions } from "../api";
import { columns } from "../components/columns";

const AdminCoursesView = () => {
  const { data: courses, isLoading } = useQuery(getAdminCoursesOptions());

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="All Courses"
        description="Manage platform courses and track student progress."
      />
      <DataTable
        columns={columns}
        data={courses || []}
        searchKey="title"
        searchPlaceholder="Search courses..."
      />
    </div>
  );
};

export default AdminCoursesView;

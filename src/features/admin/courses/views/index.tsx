import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { getCoursesOptions } from "#/features/common/api/courses";
import { useQuery } from "@tanstack/react-query";
import { columns } from "../components/columns";

const AdminCourseView = () => {
  const { data, isLoading } = useQuery(getCoursesOptions());

  if (isLoading) return <LoadingState />;

  return (
    <div>
      <DataTable columns={columns} data={data?.data || []} />
    </div>
  );
};

export default AdminCourseView;

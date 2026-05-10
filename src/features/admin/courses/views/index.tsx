import { DataTable } from "@/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getAdminCoursesOptions } from "../api";
import { columns } from "../components/columns";
import { CourseHeader } from "#/features/common/components/headers/course";

const AdminCoursesView = () => {
  const {
    data: courses,
    isLoading,
    isError,
    error,
  } = useQuery(getAdminCoursesOptions());

  if (isLoading) {
    return <div>Loading courses...</div>;
  }

  if (isError) {
    return <div>Error loading courses: {error.message}</div>;
  }

  return (
    <div className="space-y-4">
      <CourseHeader />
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

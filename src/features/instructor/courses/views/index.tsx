import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { CourseHeader } from "@/features/common/components/headers/course";
import { columns } from "../components/columns";
import { getInstructorCoursesOptions, useCreateInstructorCourse } from "../api";

const InstructorCoursesView = () => {
  const { data: courses, isLoading } = useQuery(
    getInstructorCoursesOptions()
  );

  const createCourse = useCreateInstructorCourse();

  if (isLoading) return <div>Loading courses...</div>;

  return (
    <div className="space-y-4">
      <CourseHeader 
        canCreate 
        onSubmit={(values) => createCourse.mutate(values)}
        isPending={createCourse.isPending}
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

export default InstructorCoursesView;




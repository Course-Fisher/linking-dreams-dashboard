import { DataTable } from "@/components/common/table/data-table";
import { columns } from "@/features/instructor/courses/components/columns";
import { getInstructorCoursesOptions } from "@/features/instructor/courses/api";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/courses/")({
  component: RouteComponent,
});

function RouteComponent() {
  const {
    data: courses,
    isLoading,
    isError,
    error,
  } = useQuery(getInstructorCoursesOptions());

  if (isLoading) {
    return <div>Loading courses...</div>;
  }

  if (isError) {
    return <div>Error loading courses: {error.message}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">My Courses</h2>
        <Button asChild>
          <Link to="/_protected/instructor/courses/create">
            <Plus className="mr-2 h-4 w-4" /> Add Course
          </Link>
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={courses || []}
        searchKey="title"
        searchPlaceholder="Search courses..."
      />
    </div>
  );
}

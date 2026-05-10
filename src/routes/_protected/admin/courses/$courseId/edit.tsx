import { getAdminCourseOptions } from "#/features/admin/courses/api";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_protected/admin/courses/$courseId/edit",
)({
  component: RouteComponent,
  staticData: {
    breadcrumb: "Edit Course",
  },
});

function RouteComponent() {
  const { courseId } = Route.useParams();
  const {
    data: course,
    isLoading,
    isError,
  } = useQuery(getAdminCourseOptions(courseId));

  if (isLoading) return <div>Loading course details...</div>;
  if (isError || !course) return <div>Error loading course</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight">Edit Course</h2>
        <p className="text-muted-foreground">
          Update the details for "{course.title}"
        </p>
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/courses/create")({
  component: RouteComponent,
  staticData: {
    breadcrumb: "Create Course",
  },
});

function RouteComponent() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight">Create Course</h2>
        <p className="text-muted-foreground">
          Add a new course to your catalog
        </p>
      </div>
    </div>
  );
}

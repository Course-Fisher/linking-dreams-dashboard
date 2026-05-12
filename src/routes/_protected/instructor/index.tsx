import TotalEnrollments from "#/components/dashboard/charts/total-enrollments";
import TotalVisitorsChart from "#/components/dashboard/charts/total-visitors";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
      </div>

      <TotalEnrollments />
      <TotalVisitorsChart />
    </>
  );
}

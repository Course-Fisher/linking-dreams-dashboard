import { createFileRoute } from "@tanstack/react-router";
import InstructorOnboardingView from "#/features/instructor/onboarding/views";

export const Route = createFileRoute("/_protected/onboarding/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex items-center justify-center h-screen">
      <InstructorOnboardingView />
    </div>
  );
}

import InstructorWishlistsView from "#/features/instructor/students/views/wishlists";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/students/wishlists")({
  component: RouteComponent,
  staticData: {
    breadcrumb: "Wishlists",
  },
});

function RouteComponent() {
  return (
    <div>
      <InstructorWishlistsView />
    </div>
  );
}

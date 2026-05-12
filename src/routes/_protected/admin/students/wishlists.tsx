import AdminWishlistsView from "#/features/admin/wishlists/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/students/wishlists")({
  component: RouteComponent,
  staticData: {
    breadcrumb: "Wishlists",
  },
});

function RouteComponent() {
  return (
    <div>
      <AdminWishlistsView />
    </div>
  );
}

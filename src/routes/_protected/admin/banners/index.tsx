import { createFileRoute } from "@tanstack/react-router";
import { BannersList } from "#/features/admin/banners/views";

export const Route = createFileRoute("/_protected/admin/banners/")({
  component: BannersList,
  staticData: {
    breadcrumb: "Banners",
  },
});

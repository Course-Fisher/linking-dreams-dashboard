import { createFileRoute } from "@tanstack/react-router";
import { BannersList } from "#/features/admin/banners/views/banners-list";

export const Route = createFileRoute("/_protected/admin/banners/")({
  component: BannersList,
  staticData: {
    breadcrumb: "Banners",
  },
});

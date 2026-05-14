import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/transactions")({
  staticData: {
    breadcrumb: ["Transactions"],
  },
});
